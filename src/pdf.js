import * as pdfjs from "pdfjs-dist";
import workerURL from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { templates } from "./model.js";
import { sha256Hex } from './crypto.js';
pdfjs.GlobalWorkerOptions.workerSrc = workerURL;
function db() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open("garden-original-pages", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("files");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
export async function sourceFile(action, key, value) {
  const store = await db();
  return new Promise((resolve, reject) => {
    const tx = store.transaction(
      "files",
      action === "get" ? "readonly" : "readwrite",
    );
    const os = tx.objectStore("files");
    const req = action === "put" ? os.put(value, key) : os[action](key);
    tx.oncomplete = () => {
      store.close();
      resolve(req.result);
    };
    tx.onabort = () => {
      store.close();
      reject(tx.error);
    };
  });
}
export async function parseBook(file) {
  if (!/\.pdf$/i.test(file.name)) throw Error("请选择 PDF 文件。");
  if (file.size > 50 * 1024 * 1024)
    throw Error("教材超过 50 MB，请先拆成小册。");
  const data = await file.arrayBuffer();
  const hash = await sha256Hex(data);
  const pdf = await pdfjs.getDocument({
    data,
    isEvalSupported: false,
    useSystemFonts: true,
  }).promise;
  try {
    if (pdf.numPages > 200) throw Error("教材超过 200 页，请拆分后再导入。");
    const outline = await pdf.getOutline();
    const titles = new Map();
    async function visit(items) {
      for (const item of items || []) {
        try {
          const dest =
            typeof item.dest === "string"
              ? await pdf.getDestination(item.dest)
              : item.dest;
          if (dest) {
            const page =
              typeof dest[0] === "number"
                ? dest[0] + 1
                : (await pdf.getPageIndex(dest[0])) + 1;
            titles.set(page, item.title);
          }
        } catch {
          /* Broken bookmark: use the page heading. */
        }
        await visit(item.items);
      }
    }
    await visit(outline);
    const units = [];
    let chapter = "";
    for (let page = 1; page <= pdf.numPages; page++) {
      const p = await pdf.getPage(page);
      const content = await p.getTextContent();
      const text = content.items
        .map((x) => x.str || "")
        .join(" ")
        .trim()
        .slice(0, 4000);
      chapter =
        titles.get(page) ||
        text.match(/^(第.{1,6}[章课单元][^。！？]{0,14})/)?.[1] ||
        chapter;
      units.push({
        id: String(page),
        page,
        title: chapter ? `${chapter} · 第 ${page} 页` : `第 ${page} 页`,
        text,
        ready: false,
        games: templates(text),
      });
    }
    return { id: hash, title: file.name.replace(/\.pdf$/i, ""), units };
  } finally {
    await pdf.destroy();
  }
}

export async function renderPdfPagePreview(file, pageNo = 1, maxWidth = 520) {
  if (!file || typeof document === "undefined") return "";
  const data = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({
    data,
    isEvalSupported: false,
    useSystemFonts: true,
  }).promise;
  try {
    const safePage = Math.max(1, Math.min(pdf.numPages, Number(pageNo) || 1));
    const page = await pdf.getPage(safePage);
    const vp1 = page.getViewport({ scale: 1 });
    const scale = Math.min(2, maxWidth / Math.max(1, vp1.width));
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext("2d");
    await page.render({ canvasContext: ctx, viewport }).promise;
    return canvas.toDataURL("image/png");
  } finally {
    await pdf.destroy();
  }
}
