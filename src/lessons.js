// Original, offline mini-lessons. A transfer question uses a different example.
// Question tuple: [stem, options, correctIndex, explanation, causes]. `causes` labels
// every wrong option with one entry of `causeKinds`, so the error book can group
// mistakes by why they happened instead of only by lesson.
export const causeKinds={
  '概念混淆':'把相近的概念或规则弄混了，先回到模型里看清意义。',
  '计算失误':'思路对了，算的时候出了错，做完后代回去检查。',
  '单位遗漏':'数值对了，单位用错或漏写，先想想量的是什么。',
  '审题不清':'题目里的关键词或条件没有看全，读题时圈出关键字。',
  '方法不当':'选错了运算或步骤，先说清楚要求的是什么，再选方法。',
};
export const subjects={
  primary:['数学','语文','英语','科学'],
  junior:['数学','物理','英语'],
};
export const lessons=[
  {id:'fraction',stage:'primary',subject:'数学',topic:'数与运算',title:'给野餐面包分一分',goal:'认识几分之几',intro:'同一条面包，平均切成四份。拿走几份，就占整条的几分之几。',control:'取走的份数',range:[1,4,2],read:n=>`取走 ${n} 份，占整条的 ${n}/4。`,questions:[['面包平均分成四份，拿走三份，占整条的多少？',['1/3','3/4','4/3'],1,'分母 4 表示平均分出的总份数；分子 3 表示拿走的份数。',['概念混淆',null,'概念混淆']],['一张纸平均分成八份，涂了五份。涂色部分是多少？',['5/8','8/5','3/8'],0,'把整张纸看作一个整体，平均八份取五份，记作 5/8。',[null,'概念混淆','审题不清']]]},
  {id:'area',stage:'primary',subject:'数学',topic:'图形与测量',title:'给花圃铺方砖',goal:'用单位方格量面积',intro:'每块砖是一个面积为 1 平方米的正方形。花圃有两行，试着改变每行的块数。',control:'每行的块数',range:[1,6,3],read:n=>`2 行 × ${n} 块，每块 1 平方米，共 ${2*n} 平方米。`,questions:[['每行铺四块，铺了两行，每块 1 平方米。面积是多少？',['6 平方米','8 米','8 平方米'],2,'共 2 × 4 = 8 块。测的是面积，所以单位是平方米。',['方法不当','单位遗漏',null]],['每行三块，一共三行，每块 1 平方米。面积是多少？',['6 平方米','9 平方米','9 米'],1,'3 × 3 = 9，九块单位方砖覆盖 9 平方米。',['方法不当',null,'单位遗漏']]]},
  {id:'perimeter',stage:'primary',subject:'数学',topic:'图形与测量',title:'绕花圃走一圈',goal:'区分周长与面积',intro:'小路只沿花圃的外边。宽固定为 2 米，改变长，看看绕一圈的路有多长。',control:'长（米）',range:[1,6,4],read:n=>`绕一圈：${n} + 2 + ${n} + 2 = ${2*(n+2)} 米。`,questions:[['一块长 5 米、宽 2 米的花圃，四边围栏共多长？',['10 米','14 米','7 米'],1,'两条长边与两条宽边都要围上：(5 + 2) × 2 = 14 米。',['审题不清',null,'概念混淆']],['长 4 米、宽 3 米的长方形，周长是多少？',['12 平方米','7 米','14 米'],2,'周长是四条边的长度和，4 + 3 + 4 + 3 = 14 米。',['概念混淆','方法不当',null]]]},
  {id:'multiply',stage:'primary',subject:'数学',topic:'数与运算',title:'果园里的乘法',goal:'理解乘法的意义',intro:'果园每行都种 4 棵树。加一行、减一行，看看几个 4 相加怎样写成乘法。',control:'种了几行',range:[1,5,3],read:n=>`${n} 行，每行 4 棵：${n} 个 4 相加，${n} × 4 = ${4*n} 棵。`,questions:[['每行 4 棵树，种了 3 行。哪个算式表示一共有多少棵？',['3 + 4','3 × 4','4 − 3'],1,'3 个 4 相加，可以写成 3 × 4 = 12。',['方法不当',null,'方法不当']],['5 个盘子，每盘放 2 个桃子，一共有几个桃子？',['7 个','10 个','3 个'],1,'5 个 2 相加：5 × 2 = 10 个。',['方法不当',null,'方法不当']]]},
  {id:'radical',stage:'primary',subject:'语文',topic:'识字与写字',title:'会变身的「青」字',goal:'形声字：形旁表义，声旁表音',intro:'「青」可以和不同的偏旁组成新字。换一个偏旁，看看字义跟着怎样变化。',control:'换一个形旁',range:[0,3,0],read:n=>{const [r,c,m]=radicals[n];return `${r} + 青 = ${c}：和「${m}」有关，读音像「青」。`;},questions:[['「晴天」的「晴」为什么是日字旁？',['和太阳有关','和水有关','和说话有关'],0,'形声字的形旁提示意思：晴天有太阳，所以用「日」。',[null,'概念混淆','概念混淆']],['「河、湖、海」都有三点水，这些字大多和什么有关？',['树木','水','说话'],1,'三点水（氵）是形旁，提示这些字与水有关。',['概念混淆',null,'概念混淆']]]},
  {id:'plural',stage:'primary',subject:'英语',topic:'词汇与语法',title:'How many apples?',goal:'可数名词的复数加 -s',intro:'数一数篮子里的苹果。只有一个时说 one apple，多于一个时，apple 后面要加 -s。',control:'苹果的个数',range:[1,5,1],read:n=>n===1?'one apple：只有一个，名词不加 -s。':`${numberWords[n-1]} apples：多于一个，apple 加 -s。`,questions:[['Look! There are four ___ on the table.',['apple','apples','an apple'],1,'数量多于一个，名词用复数：four apples。',['概念混淆',null,'概念混淆']],['I have one ___. （我有一本书）',['book','books','a books'],0,'只有一本，用单数：one book。',[null,'概念混淆','概念混淆']]]},
  {id:'shadow',stage:'primary',subject:'科学',topic:'地球与宇宙',title:'太阳和影子',goal:'太阳越高，影子越短',intro:'操场上立着一根 1 米高的木杆。调一调太阳的高度，看看影子的长短和方向。',control:'太阳高度（度）',range:[20,70,45],read:n=>`太阳高度 ${n}°，1 米高的木杆影子约长 ${(1/Math.tan(n*Math.PI/180)).toFixed(1)} 米，影子落在背对太阳的一侧。`,questions:[['一天中什么时候，操场上旗杆的影子最短？',['早晨','中午','傍晚'],1,'中午太阳最高，光线最陡，影子最短。',['概念混淆',null,'概念混淆']],['傍晚太阳快落山时，人的影子是什么样的？',['又长又斜','几乎看不见','和中午一样短'],0,'傍晚太阳很低，光线斜照，影子被拉得很长。',[null,'概念混淆','概念混淆']]]},
  {id:'equation',stage:'junior',subject:'数学',topic:'代数',title:'天平两边同时减',goal:'理解等式的性质',intro:'从 x + 3 = 8 开始。两边同时拿走相同数量的单位砝码，等式仍然成立。',control:'每侧移走的个数',range:[0,3,0],read:n=>n===3?'砝码全部移走，剩下 x = 5。':`两侧各移走 ${n} 个：x + ${3-n} = ${8-n}。`,questions:[['从 x + 3 = 8 得到 x = 5，应当怎样操作？',['两边都减 3','只在左边减 3','两边都加 3'],0,'等式两边同时减去同一个数，等式依然成立。',[null,'概念混淆','概念混淆']],['若 y + 7 = 12，保持等式成立并求出 y。',['两边减 12，y = 7','两边加 7，y = 19','两边减 7，y = 5'],2,'两边同时减 7，左边只剩 y，右边 12 − 7 = 5。',['方法不当','概念混淆',null]]]},
  {id:'linear',stage:'junior',subject:'数学',topic:'函数',title:'在坐标纸上追踪一个点',goal:'从自变量求函数值',intro:'直线上的点都满足 y = 2x + 1。沿横轴移动一步，看看纵坐标变了多少。',control:'横坐标 x',range:[0,4,1],read:n=>`x = ${n} 时，y = 2 × ${n} + 1 = ${2*n+1}。`,questions:[['在 y = 2x + 1 中，x 从 1 增到 2，y 增加多少？',['1','2','3'],1,'两点的纵坐标分别为 3 和 5，相差 2。',['概念混淆',null,'审题不清']],['如果 y = 3x + 1，x 从 2 增到 3，y 增加多少？',['1','2','3'],2,'代入得到 7 和 10，相差 3。常数项不影响这一步的增量。',['概念混淆','审题不清',null]]]},
  {id:'triangle',stage:'junior',subject:'数学',topic:'几何',title:'直角三角形里的一对角',goal:'利用内角和推理',intro:'三角形有一个直角。拖动下方的角度，观察另一只锐角怎样变化。',control:'左下角（度）',range:[25,65,45],read:n=>`另一只锐角 = 180° − 90° − ${n}° = ${90-n}°。`,questions:[['直角三角形的一个锐角是 35°，另一个锐角是多少？',['55°','65°','145°'],0,'两个锐角的和是 90°，所以另一角为 90° − 35° = 55°。',[null,'计算失误','概念混淆']],['直角三角形的一个锐角变为 62°，另一锐角是多少？',['118°','28°','38°'],1,'180° − 90° − 62° = 28°。',['概念混淆',null,'计算失误']]]},
  {id:'pythagoras',stage:'junior',subject:'数学',topic:'几何',title:'直角边与斜边',goal:'勾股定理 a² + b² = c²',intro:'一条直角边固定为 4。拉长另一条直角边 a，看看两直角边的平方和与斜边的关系。',control:'直角边 a',range:[3,8,3],read:n=>{const s=n*n+16,c=Math.sqrt(s);return `${n}² + 4² = ${s}，斜边 c = √${s} ${Number.isInteger(c)?'= '+c:'≈ '+c.toFixed(2)}。`;},questions:[['直角三角形两条直角边为 6 和 8，斜边是多少？',['10','14','48'],0,'6² + 8² = 36 + 64 = 100，斜边是 √100 = 10。',[null,'概念混淆','方法不当']],['直角三角形三边为 5、12、x，x 是斜边，x 是多少？',['17','13','7'],1,'5² + 12² = 25 + 144 = 169，x = 13。',['概念混淆',null,'概念混淆']]]},
  {id:'lever',stage:'junior',subject:'物理',topic:'简单机械',title:'跷跷板上的平衡',goal:'杠杆平衡条件 F₁L₁ = F₂L₂',intro:'左边 3 N 的钩码挂在离支点 2 格处。移动右边 2 N 的钩码，找到让杠杆水平的位置。',control:'右侧钩码离支点（格）',range:[1,5,1],read:n=>`左：3 N × 2 格 = 6；右：2 N × ${n} 格 = ${2*n}。${n===3?'两边相等，杠杆平衡。':n<3?'左边乘积更大，左端下沉。':'右边乘积更大，右端下沉。'}`,questions:[['左边 4 N 挂在离支点 3 格处，右边挂 6 N 的钩码，挂在几格处杠杆平衡？',['2 格','3 格','4 格'],0,'F₁L₁ = F₂L₂：4 × 3 = 6 × 2，所以挂在 2 格处。',[null,'概念混淆','计算失误']],['用撬棍撬石头，手握的位置离支点越远，会怎样？',['越省力','越费力','用力不变'],0,'动力臂越长，需要的动力越小，所以越省力。',[null,'概念混淆','概念混淆']]]},
  {id:'speed',stage:'junior',subject:'物理',topic:'机械运动',title:'小车的路程与时间',goal:'速度 v = s ÷ t',intro:'小车以 2 m/s 匀速前进。拖动时间，看看它走过的路程怎样变化。',control:'时间 t（秒）',range:[1,6,2],read:n=>`t = ${n} s 时，s = v × t = 2 m/s × ${n} s = ${2*n} m。`,questions:[['小明 4 秒跑了 20 米，他的平均速度是多少？',['5 m/s','80 m/s','16 m/s'],0,'v = s ÷ t = 20 m ÷ 4 s = 5 m/s。',[null,'方法不当','方法不当']],['汽车以 15 m/s 的速度行驶 6 s，通过的路程是多少？',['2.5 m','90 m','21 m'],1,'s = v × t = 15 m/s × 6 s = 90 m。',['方法不当',null,'方法不当']]]},
  {id:'tense',stage:'junior',subject:'英语',topic:'语法',title:'时间轴上的动词',goal:'区分一般过去时、现在时和将来时',intro:'同一件事 play football，放在不同的时间里，动词的样子会变。沿时间轴移动看看。',control:'时间位置',range:[0,2,1],read:n=>`${tenseLines[n][0]}${tenseLines[n][1]}${tenseLines[n][2]}（${tenseLines[n][3]}）`,questions:[['Last Sunday, Tom ___ his grandma.',['visits','visited','will visit'],1,'Last Sunday 表示过去，用一般过去时 visited。',['审题不清',null,'审题不清']],['Look at the dark clouds! It ___ rain tomorrow.',['will','rained','rains'],0,'tomorrow 表示将来，用 will + 动词原形。',[null,'审题不清','审题不清']]]},
];
const radicals=[['氵','清','水'],['日','晴','太阳'],['目','睛','眼睛'],['讠','请','说话']];
const numberWords=['one','two','three','four','five'];
const tenseLines=[['Yesterday I ','played',' football.','一般过去时'],['I ','play',' football every day.','一般现在时'],['Tomorrow I ','will play',' football.','一般将来时']];

const ink='#325752',blue='#57879c',red='#bf6b57',green='#73945e';
const rect=(x,y,w,h,c,r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
const text=(x,y,s,color=ink,size)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}"${size?` font-size="${size}"`:''}>${s}</text>`;
const line=(x,y,xx,yy,color=ink,w=2)=>`<path d="M${x} ${y}L${xx} ${yy}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
const range=n=>Array.from({length:n},(_,i)=>i);
const r1=v=>Math.round(v*10)/10;
const svgEsc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export function lessonRead(l, n) {
  if (typeof l.read === "function") return l.read(n);
  const step = l.steps?.[n] || l.steps?.[0];
  return step ? `${step.label}：${step.detail}` : l.intro || "";
}
export function diagram(l,n){
  if (l.ai && Array.isArray(l.steps) && l.steps.length) {
    const idx = Math.max(0, Math.min(l.steps.length - 1, Number(n) || 0));
    const cur = l.steps[idx];
    const total = l.steps.length;
    const span = total > 1 ? 210 / (total - 1) : 0;
    const dots = l.steps
      .map(
        (_, i) =>
          `<circle cx="${70 + i * span}" cy="30" r="${i === idx ? 10 : 6}" fill="${i === idx ? red : i < idx ? green : "#fff"}" stroke="${i === idx ? red : blue}" stroke-width="2"/>` +
          text(70 + i * span, 34, i + 1, i <= idx ? "#fff" : ink, 11),
      )
      .join("");
    const art =
      line(70, 30, 280, 30, "#c8d7cf", 3) +
      dots +
      rect(26, 54, 298, 76, "#fffdf5", 14) +
      `<rect x="26" y="54" width="298" height="76" rx="14" fill="none" stroke="${blue}" stroke-width="2"/>` +
      text(175, 81, svgEsc(`第 ${idx + 1} 步 · ${cur.label}`), red, 14) +
      text(175, 111, svgEsc(cur.visual || cur.label), ink, 17) +
      text(175, 152, svgEsc(`${l.subject} · AI 教材微课（共 ${total} 步）`), blue, 12);
    return `<svg class="lesson-diagram" viewBox="0 0 350 166" role="img" aria-label="${svgEsc(lessonRead(l, idx))}">${art}</svg>`;
  }
  let art='';
  switch(l.id){
    case 'fraction':art=range(4).map(i=>`<g transform="translate(0 ${i<n?-8:5})">${rect(35+70*i,55,66,57,i<n?'#d89251':'#ead7a7',12)}${rect(43+70*i,64,50,33,i<n?'#f6c984':'#f9e6bf',9)}${line(53+70*i,77,58+70*i,71,'#bd894b',3)}${line(63+70*i,83,68+70*i,77,'#bd894b',3)}</g>`).join('')+text(172,147,'平均分成 4 份');break;
    case 'area':case 'perimeter':{const left=175-n*17;art=range(2*n).map(i=>rect(left+(i%n)*34,46+Math.floor(i/n)*34,32,32,l.id==='area'?(i<n?'#91b58c':'#abc9a4'):'#dbe5d0')).join('');if(l.id==='perimeter')art+=`<rect x="${left}" y="46" width="${n*34}" height="68" fill="none" stroke="${red}" stroke-width="4"/>`;if(l.id==='area')art+=text(left+16,68,'1㎡','#264f38');art+=text(175,141,l.id==='area'?`每行 ${n} 块`:`长 ${n} 米`)+text(left-26,87,l.id==='area'?'2 行':'2 米');break;}
    case 'multiply':{const top=78-n*12;art=range(n).map(i=>range(4).map(j=>{const x=124+j*36,y=top+i*24;return `${rect(x-2,y+5,4,8,'#8a6a43',1)}<circle cx="${x}" cy="${y}" r="9" fill="${i===n-1?'#91b58c':green}"/>`;}).join('')+text(92,top+i*24+5,`第 ${i+1} 行`,ink,12)).join('')+text(175,156,`${n} 个 4：${n} × 4 = ${4*n}`);break;}
    case 'radical':{const [r,c,m]=radicals[n];art=rect(36,34,72,72,'#f3d9cf',10)+text(72,84,r,red,44)+text(122,80,'+',ink,26)+rect(136,34,72,72,'#dfe9e1',10)+text(172,84,'青',ink,44)+text(222,80,'=',ink,26)+rect(236,34,76,72,'#fff',10)+`<rect x="236" y="34" width="76" height="72" rx="10" fill="none" stroke="${green}" stroke-width="2"/>`+text(274,84,`<tspan fill="${red}">${c}</tspan>`,ink,44)+text(175,140,`形旁「${r}」表示和${m}有关；声旁「青」提示读音`,ink,13);break;}
    case 'plural':{const left=175-(n-1)*30;art=range(n).map(i=>{const x=left+i*60;return `<circle cx="${x}" cy="72" r="20" fill="${red}"/><path d="M${x} 54c2-8 8-10 13-9-2 6-7 9-13 9z" fill="${green}"/>${line(x,52,x-2,46,'#8a6a43',2)}`;}).join('')+text(175,134,n===1?'one apple':`${numberWords[n-1]} apple<tspan fill="${red}">s</tspan>`,ink,22);break;}
    case 'shadow':{const rad=n*Math.PI/180,base=110,ground=140,h=60,L=h/Math.tan(rad),d=Math.hypot(L,h),sx=base-70*L/d,sy=ground-h-70*h/d;art=line(20,ground,330,ground,'#9aa98c',2)+`<path d="M${base} ${ground}h${r1(L)}" stroke="#7f8a85" stroke-width="7" stroke-linecap="round" opacity=".55"/>`+`<path d="M${r1(base+L)} ${ground}L${r1(sx)} ${r1(sy)}" stroke="#d8a14a" stroke-width="1.5" stroke-dasharray="5 5"/>`+line(base,ground,base,ground-h,'#8a6a43',5)+`<circle cx="${r1(sx)}" cy="${r1(sy)}" r="13" fill="#f2bd4b"/>`+text(r1(base+L/2),ground+18,`影子 ${(1/Math.tan(rad)).toFixed(1)} 米`,ink,12)+text(base-22,ground-26,'1 米',ink,12);break;}
    case 'equation':art=line(92,100,243,100,blue,5)+line(92,91,92,100)+line(243,91,243,100)+`<path d="M47 83h103l-9 9H57ZM191 83h108l-9 9h-89Z" fill="#739eab"/>`+`<path d="M175 100l-20 32h40z" fill="${green}"/>`+rect(60,56,29,27,blue)+text(74,76,'x','#fff')+range(3-n).map(i=>rect(92+i*15,68,13,15,red)).join('')+range(8-n).map(i=>rect(212+i%4*16,68-16*Math.floor(i/4),14,15,red)).join('')+text(175,157,'两侧始终平衡');break;
    case 'linear':art=line(72,133,297,133)+line(72,133,72,12)+line(72,122,272,34,blue,3)+range(5).map(i=>text(72+i*50,154,i)).join('')+line(72+50*n,133,72+50*n,122-22*n,red,1.5)+`<circle cx="${72+50*n}" cy="${122-22*n}" r="6" fill="${red}"/>`+text(111+44*n,112-22*n,`(${n}, ${2*n+1})`)+text(310,138,'x')+text(58,18,'y');break;
    case 'triangle':{const rad=n*Math.PI/180, dx=145*Math.cos(rad),dy=145*Math.sin(rad),x=180-dx/2,y=143-dy;art=`<path d="M${x} 143h${dx}V${y}Z" fill="#dae9e4" stroke="${blue}" stroke-width="3"/><path d="M${x+dx-10} 143v-10h10" fill="none" stroke="${ink}"/>`+text(x-26,141,n+'°',red)+text(x+dx+27,y+7,(90-n)+'°',blue);break;}
    case 'pythagoras':{const u=15,ax=120,ay=135,bx=ax+n*u,cy=ay-4*u,c=Math.sqrt(n*n+16);art=`<path d="M${ax} ${ay}H${bx}L${ax} ${cy}Z" fill="#dae9e4" stroke="${blue}" stroke-width="3"/><path d="M${ax} ${ay-10}h10v10" fill="none" stroke="${ink}"/>`+text((ax+bx)/2,ay+19,`a = ${n}`,red)+text(ax-24,(ay+cy)/2+5,'b = 4',blue)+text(r1((ax+bx)/2+28),r1((ay+cy)/2-6),`c ${Number.isInteger(c)?'= '+c:'≈ '+c.toFixed(2)}`,ink)+text(272,40,`${n*n} + 16 = ${n*n+16}`,ink,13);break;}
    case 'lever':{const diff=2*n-6,angle=Math.max(-12,Math.min(12,diff*3)),cx=175,cy=78,unit=27;art=`<path d="M${cx} ${cy}l-16 40h32z" fill="${green}"/>`+line(40,118,310,118,'#9aa98c',2)+`<g transform="rotate(${angle} ${cx} ${cy})">${rect(cx-5*unit-8,cy-5,10*unit+16,10,'#c79a5a',4)}${range(11).map(i=>line(cx+(i-5)*unit,cy-5,cx+(i-5)*unit,cy+5,'#7c5a33',1)).join('')}${line(cx-2*unit,cy+5,cx-2*unit,cy+24,ink,1.5)}${rect(cx-2*unit-13,cy+24,26,24,blue,4)}${text(cx-2*unit,cy+41,'3N','#fff',12)}${line(cx+n*unit,cy+5,cx+n*unit,cy+24,ink,1.5)}${rect(cx+n*unit-12,cy+24,24,20,red,4)}${text(cx+n*unit,cy+39,'2N','#fff',12)}</g>`+text(175,152,diff===0?'平衡：3 × 2 = 2 × 3':diff<0?`左端下沉：6 > ${2*n}`:`右端下沉：6 < ${2*n}`,ink,13);break;}
    case 'speed':{const x0=30,px=25,car=x0+px*2*n;art=line(x0,110,x0+300,110,'#9aa98c',3)+range(7).map(i=>line(x0+i*50,106,x0+i*50,116,ink,1.5)+text(x0+i*50,132,`${i*2}`,ink,12)).join('')+`<path d="M${x0} 92H${car}" stroke="${red}" stroke-width="4" stroke-dasharray="2 6" stroke-linecap="round"/>`+rect(car-22,76,40,20,blue,6)+rect(car-10,66,20,12,'#8fb5c4',4)+`<circle cx="${car-12}" cy="98" r="6" fill="${ink}"/><circle cx="${car+8}" cy="98" r="6" fill="${ink}"/>`+text(Math.max(70,Math.min(280,car)),48,`${n} s · ${2*n} m`,red)+text(330,150,'m',ink,12);break;}
    case 'tense':{const xs=[70,175,280],labels=['yesterday','every day','tomorrow'];art=line(40,62,310,62,blue,3)+`<path d="M310 62l-9-5v10z" fill="${blue}"/>`+xs.map((x,i)=>`<circle cx="${x}" cy="62" r="${i===n?10:6}" fill="${i===n?red:'#fff'}" stroke="${i===n?red:blue}" stroke-width="2"/>`+text(x,40,labels[i],i===n?red:ink,13)).join('')+text(175,112,`${tenseLines[n][0]}<tspan fill="${red}">${tenseLines[n][1]}</tspan>${tenseLines[n][2]}`,ink,17)+text(175,144,tenseLines[n][3],blue,13);break;}
  }
  return `<svg class="lesson-diagram" viewBox="0 0 350 166" role="img" aria-label="${l.read(n)}">${art}</svg>`;
}
