import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const base = process.env.GARDEN_URL || "http://127.0.0.1:5175";
await mkdir(".preview", { recursive: true });
const browser = await chromium.launch({ headless: true, channel: process.env.PW_CHANNEL });
const qpdf = (text) => {
  const content = `BT /F1 16 Tf 50 700 Td (${text}) Tj ET`;
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];
  let s = "%PDF-1.4\n",
    positions = [0];
  for (const [i, o] of objs.entries()) {
    positions.push(s.length);
    s += `${i + 1} 0 obj\n${o}\nendobj\n`;
  }
  const start = s.length;
  s +=
    "xref\n0 6\n0000000000 65535 f \n" +
    positions
      .slice(1)
      .map((n) => String(n).padStart(10, "0") + " 00000 n \n")
      .join("") +
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`;
  return Buffer.from(s);
};
try {
  for (const width of [1280, 390]) {
    const c = await browser.newContext({
        viewport: { width, height: 850 },
        locale: "zh-CN",
      }),
      page = await c.newPage(),
      errors = [];
    page.setDefaultTimeout(6000);
    page.on("pageerror", (e) => errors.push(e.message));
    const act = (id) => page.locator(`[data-act="${id}"]`).first().click();
    const submit = async (name) =>
      page.locator(`#${name} button:not([type=button])`).click();
    const state = () =>
      page.evaluate(() =>
        JSON.parse(localStorage.getItem("little-discovery-garden.v1")),
      );
    const fit = async () =>
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "horizontal overflow",
      );
    const gate = async () => {
      await act("gate");
      await page.locator("[name=pin]").fill("2468");
      await submit("gate");
    };
    const switchStage = async (stage) => {
      await gate();
      await act("settings");
      await page.locator("[name=stage]").selectOption(stage);
      await submit("settings");
    };
    await page.goto(base);
    await page.getByRole("heading", { name: "选择你的学习阶段" }).waitFor();
    await fit();
    await page.screenshot({
      path: `.preview/entry-${width}.png`,
      fullPage: true,
    });
    await act("stage:garden");
    await page.locator("[name=nick]").fill("测试小芽");
    await page.locator("[name=pin]").fill("2468");
    await submit("profile");
    await act("demo");
    await act("demostep");
    await act("demostep");
    await act("home");
    assert.equal((await state()).records.length, 0);
    await page.screenshot({
      path: `.preview/garden-${width}.png`,
      fullPage: true,
    });
    await fit();
    await act("games");
    const task = "garden-reader:picnic:match";
    await act("start:" + task);
    await act("hold:0");
    await act("cup:0");
    await act("hold:1");
    await act("cup:1");
    await act("hint");
    await act("listen");
    await act("pause");
    await act("home");
    await switchStage("junior");
    await page.getByRole("heading", { name: "学习工作台" }).waitFor();
    await switchStage("garden");
    await page.reload();
    await act("resume");
    await act("unpause");
    assert.equal(await page.locator(".vessel.filled").count(), 2);
    await act("check");
    assert.equal((await state()).mistakes[task],undefined,'没摆完不算错误');
    await act("hold:2");
    await act("cup:2");
    await fit();
    await page.screenshot({ path: `.preview/game-${width}.png` });
    await act("check");
    await act("home");
    assert.equal((await state()).ledger["game/" + task].amount, 3);
    await act("games");
    await act("start:" + task);
    await act("together");
    for (let i = 0; i < 3; i++) {
      await act("hold:" + i);
      await act("cup:" + i);
    }
    await act("check");
    await act("stickers");
    await act("buy:flower");
    await act("cancelsticker");
    assert.equal((await state()).ledger['sticker/flower'],undefined);
    await act("buy:flower");
    await act("exchange:flower");
    await act("move:flower");
    await act("plant:4");
    assert.equal((await state()).stickers.flower,4);
    await act('buy:rabbit'); await page.getByText('还差 5 颗种子。').waitFor();
    const p = await state();
    assert.equal(
      Object.values(p.ledger).reduce((a, v) => a + v.amount, 0),
      0,
    );
    assert.equal(p.records.at(-1).help, "亲子共玩");
    await act("go:stories");
    await act('shelffilter:done'); await page.getByText('还没有读完的故事。',{exact:false}).waitFor(); await act('shelffilter:all');
    assert.equal(await page.locator(".picture-grid .picture-card").count(), 17);
    await page.screenshot({ path: `.preview/stories-${width}.png`, fullPage: true });
    await fit();
    await act("picture:crow-water");
    await page.locator(".read-spread").waitFor();
    await page.locator(".picture-player svg").waitFor();
    await page.waitForTimeout(700);
    await page.screenshot({ path: `.preview/picture-${width}.png`, fullPage: true });
    assert.match(await page.locator(".page-copy").innerText(), /乌鸦|瓶子/);
    assert.equal((await state()).sessions["picture/storybook:crow-water"].step, 0);
    await act("voice");
    await page.getByRole("button", { name: "继续朗读" }).waitFor();
    await act("voice");
    await act("storynext");
    assert.equal((await state()).reading["crow-water"], 1);
    await act("stories");
    assert.match(await page.locator("[data-act=\"picture:crow-water\"]").innerText(), /读到第 2 页/);
    await page.reload();
    await page.getByRole('heading',{name:'乌鸦喝水 · 第 2 页'}).waitFor();
    await act("resume");
    await page.getByText(/第 2 页　·　共 4 页/).waitFor();
    assert.ok(Object.values((await state()).time).some(day => day.picture > 0));
    assert.equal((await state()).sessions["picture/storybook:crow-water"].step, 1);
    await act('storynext');
    const water=page.locator('[data-crow-shot="3"] [data-water-level]'); await water.waitFor();
    await page.waitForFunction(()=>Number(document.querySelector('[data-crow-shot="3"] [data-water-level]')?.getAttribute('data-water-level') || 999)<308);
    await page.screenshot({path:`.preview/crow-stones-${width}.png`});
    await act('storynext');
    await act("storyfinish");
    assert.equal((await state()).ledger["picture/storybook:crow-water"].amount, 2);
    await act("home");
    await act("go:stories");
    await act("picture:crow-water");
    assert.equal((await state()).sessions["picture/storybook:crow-water"].step, 0);
    for (let i = 0; i < 3; i++) await act("storynext");
    await act("storyfinish");
    assert.equal((await state()).ledger["picture/storybook:crow-water"].amount, 2);
    await act("home");
    await act("go:stories");
    await act("read:garden-reader:seeds");
    await act("storynext");
    await act("storynext");
    await act("home");
    await act("games");
    await act("start:garden-reader:seeds:order");
    for (const i of [0, 1, 2]) await act("choose:" + i);
    await act("check");
    await act("home");
    await act("gate");
    await page.locator("[name=pin]").fill("1111");
    await submit("gate");
    await page.getByText("PIN 没有对上，请家长再试一次。").waitFor();
    await page.locator("[name=pin]").fill("2468");
    await submit("gate");
    await act("compose");
    await page.locator("[name=unit]").first().check();
    await page.locator("[name=unit][value=seeds]").check();
    await page.selectOption("[name=count]", "5");
    await submit("compose");
    await page.locator('.question-preview summary').first().click();
    await page.getByText('参考答案：三根').waitFor();
    await page.getByRole("heading", { name: "可布置 3 / 5 题" }).waitFor();
    await act("assign");
    await act("practice");
    await act("quiz");
    for (const [i, a] of [0, 1, 0].entries()) {
      await act("answer:" + a);
      await act("answercheck");
      if (!i) {
        await act("pause");
        await act("home");
        await act("resume");
        await act("unpause");
      }
      await act("next");
    }
    await act("home");
    await act("reviews");
    await page.getByRole('button',{name:'先看讲解'}).first().click();
    await page.locator('.storypanel').waitFor(); await act('pause'); await act('home'); await act('reviews');
    await act("retry:" + task + ":question");
    await act("answer:1");
    await act("answercheck");
    await act("next");
    await act("home");
    assert.equal((await state()).mistakes[task + ":question"].status, "已订正");
    await gate();
    await act("report");
    await page.getByText(/种子收支 · 本周/).click(); await page.getByText(/兑换：小花/).waitFor();
    await fit();
    await act("parent");
    await act("shelf");
    const file = {
      name: "sample.pdf",
      mimeType: "application/pdf",
      buffer: qpdf("Find the circle."),
    };
    await page.locator("#upload").setInputFiles(file);
    await page.getByText("已读取教材，请逐页核对后发布。").waitFor();
    const b = (await state()).books[0];
    assert.equal(b.units[0].ready, false);
    await act(`unit:${b.id}:1`);
    await page.locator('#unit textarea').fill('一起散步。'); await page.getByText(/发布后：仅亲子共读/).waitFor();
    await page.locator('#unit textarea').fill('Find the circle. 在花园里找圆形。');
    await act(`source:${b.id}:1`);
    await page
      .locator('object[type="application/pdf"]')
      .waitFor({ state: "attached" });
    await act(`unit:${b.id}:1`);
    assert.match(await page.locator('#unit textarea').inputValue(), /在花园里/);
    await submit("unit");
    await act("home");
    await act("games");
    await act(`start:${b.id}:1:find`);
    await act("choose:1");
    await act("check");
    await act("home");
    await gate();
    await act("shelf");
    await page.locator("#upload").setInputFiles(file);
    await page.getByText("这份教材已经在书架上了。").waitFor();
    await page
      .locator("#upload")
      .setInputFiles({
        ...file,
        name: "broken.pdf",
        buffer: Buffer.from("broken"),
      });
    await page.getByText("文件无法识别，请更换完整的 PDF。").waitFor();
    await act("remove:" + b.id);
    await act("parent");
    await act("shelf");
    assert.equal((await state()).books.length, 1);
    await act("remove:" + b.id);
    await page.locator("[name=pin]").fill("2468");
    await submit("confirmRemove");
    await page.locator("#upload").waitFor();
    assert.equal((await state()).books.length, 0);
    await act("home");
    const station = "garden-reader:workshop:";
    const openGame = async type => {await act("games"); await act("start:"+station+type);};
    await openGame("puzzle");
    await fit();
    await page.screenshot({path:`.preview/workshop-${width}.png`});
    await act("check");
    await act("turn:1");
    await act("pause"); await act("home"); await page.reload(); await act("resume"); await act("unpause");
    await act("check");
    await page.getByRole("heading", {name:"带回家玩"}).waitFor();
    assert.equal((await state()).mistakes[station+"puzzle"].status,"已订正");
    await act("home"); await openGame("puzzle"); await act("turn:1"); await act("check");
    await page.getByText("这项活动已领过种子").waitFor();
    await act("home"); await openGame("pattern");
    await act("choose:0"); await act("choose:0"); await act("check"); await act("undo");
    await act('choose:1'); await act('backone'); assert.deepEqual((await state()).sessions['game/'+station+'pattern'].selection,[]);
    await act("choose:0"); await act("choose:1"); await act("check");
    assert.equal((await state()).ledger["game/"+station+"pattern"].amount,3);
    await act("home"); await openGame("chime");
    assert.equal(await page.locator('[data-act="check"]').isDisabled(),true);
    await act("chime");
    const count=(await state()).sessions['game/'+station+'chime'].rings;
    await act("choose:"+count); await act("check");
    assert.equal((await state()).ledger['game/'+station+'chime'].amount,3);
    await act("home"); await gate(); await act("settings");
    await page.selectOption('[name=avatar]','bird');
    await page.locator('[name=sound]').uncheck(); await submit('settings');
    assert.equal((await state()).avatar,'bird');
    const recordCount=(await state()).records.length;
    await openGame('chime'); await page.getByText(/现在不能播放铃声/).waitFor();
    assert.equal((await state()).records.length,recordCount);
    await gate(); await act("compose"); await page.locator('[name=unit][value=workshop]').check();
    await submit('compose'); await page.getByRole('heading',{name:'可布置 2 / 3 题'}).waitFor();
    await act('assign'); await act('practice'); await act('quiz');
    for(const answer of [0,1]) {await act('answer:'+answer); await act('answercheck'); await act('next');}
    await page.getByRole('heading',{name:'收获 3 颗种子'}).waitFor();
    const river='garden-reader:riverside:';
    const riverGame=async type=>{await act('home');await act('games');await act('start:'+river+type);};
    await riverGame('bridge'); await act('place:4'); await act('place:5'); await act('check');
    assert.equal((await state()).ledger['game/'+river+'bridge'].amount,3);
    await riverGame('float'); await act('predict:1'); await act('observewater'); await act('choose:0'); await act('check');
    assert.equal((await state()).mistakes[river+'float'],undefined);
    await riverGame('theatre'); await act('role:1'); await act('choose:2'); await act('choose:0'); await act('check');
    const finale=await state();
    await act('home'); await act('footprints');
    await page.getByText('有 1 天留下了脚印').waitFor();
    await page.getByRole('heading',{name:'今天的小发现'}).waitFor();
    const stamps=page.locator('.stamp-week button'); assert.equal(await stamps.count(),7);
    assert.equal(await page.locator('.stamp-week .stamped').count(),1);
    await stamps.nth(5).click();await page.getByRole('heading',{name:'这天的小发现'}).waitFor();
    await stamps.last().click();await page.getByRole('heading',{name:'今天的小发现'}).waitFor();
    assert.equal(await page.locator('.time-strip > span').count(),4);
    assert.equal(finale.mistakes[river+'theatre'],undefined);
    assert.deepEqual(finale.records.at(-1).answers,[]);
    assert.equal(finale.ledger['game/'+river+'theatre'].amount,3);
    await act('go:home'); await act('stories'); await page.emulateMedia({reducedMotion:'reduce'});
    await act('picture:hare-tortoise');
    const still=page.locator('.picture-player svg'); await still.waitFor();
    const frame=await still.innerHTML(); await page.waitForTimeout(250);
    assert.equal(await still.innerHTML(),frame);
    await fit();
    assert.deepEqual(errors, []);
    console.log(
      "PASS real browser " +
        width +
        "px, including PDF import, restore, scores and review",
    );
    await c.close();
  }
} finally {
  await browser.close();
}



