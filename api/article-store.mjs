/**
 * 盛世普 · 文章草稿与发布记录
 * ------------------------------------------------------------------
 * 存在运行中的数据目录（默认 /data，与推荐位、计数同一块持久卷）：
 *   article-drafts.json      草稿。保存草稿只写这个文件。
 *   article-published.json   已发布的标题、摘要、正文。
 *   article-pages/<id>.html  由已发布内容生成的文章页。
 * 站内原文仍在 site/data，仓库里的 site/a/<id>.html 保持为基线。
 * 服务进程在有生成页时优先返回生成页，因此发布只影响本机进程，
 * 不会上传对象存储，也不会改线上站点。
 * ------------------------------------------------------------------
 */
import fs from "node:fs";
import path from "node:path";

const ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

export function isArticleId(id) {
  return typeof id === "string" && ID_RE.test(id);
}

function readMap(file) {
  try {
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    if (data && data.items && typeof data.items === "object") return data;
  } catch {}
  return { updatedAt: "", items: {} };
}

function writeMap(file, items) {
  const payload = { updatedAt: new Date().toISOString(), items };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(payload), "utf8");
  fs.renameSync(tmp, file);
  return payload;
}

function asEntry(raw) {
  if (!raw || typeof raw !== "object") return null;
  if (typeof raw.title !== "string" || typeof raw.excerpt !== "string" || typeof raw.bodyHtml !== "string") return null;
  return {
    title: raw.title,
    excerpt: raw.excerpt,
    bodyHtml: raw.bodyHtml,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : "",
  };
}

export function articlePageFile(dataDir, id) {
  if (!isArticleId(id)) return null;
  const dir = path.join(path.resolve(dataDir), "article-pages");
  const file = path.join(dir, `${id}.html`);
  if (!file.startsWith(dir + path.sep)) return null;
  return file;
}

export function resolvePublishedArticle(dataDir, urlPath) {
  let rel = String(urlPath || "").split("?")[0];
  try {
    rel = decodeURIComponent(rel);
  } catch {
    return null;
  }
  const matched = /^\/a\/([a-z0-9][a-z0-9-]{0,63})\.html$/.exec(rel);
  if (!matched) return null;
  const file = articlePageFile(dataDir, matched[1]);
  if (!file) return null;
  try {
    if (!fs.statSync(file).isFile()) return null;
  } catch {
    return null;
  }
  return file;
}

export function createArticleStore(dataDir) {
  const root = path.resolve(dataDir);
  const draftsFile = path.join(root, "article-drafts.json");
  const publishedFile = path.join(root, "article-published.json");

  function getFrom(file, id) {
    if (!isArticleId(id)) return null;
    return asEntry(readMap(file).items[id]);
  }

  function flags() {
    const drafts = new Set();
    const published = new Set();
    for (const id of Object.keys(readMap(draftsFile).items)) {
      if (getFrom(draftsFile, id)) drafts.add(id);
    }
    for (const id of Object.keys(readMap(publishedFile).items)) {
      if (getFrom(publishedFile, id)) published.add(id);
    }
    return { drafts, published };
  }

  function saveDraft(id, fields) {
    const data = readMap(draftsFile);
    data.items[id] = {
      title: fields.title,
      excerpt: fields.excerpt,
      bodyHtml: fields.bodyHtml,
      updatedAt: new Date().toISOString(),
    };
    writeMap(draftsFile, data.items);
    return data.items[id];
  }

  function savePublished(id, fields, html) {
    const page = articlePageFile(root, id);
    if (!page) throw new Error("无效的文章编号");
    fs.mkdirSync(path.dirname(page), { recursive: true });
    const tmp = page + ".tmp";
    fs.writeFileSync(tmp, html, "utf8");
    const data = readMap(publishedFile);
    data.items[id] = {
      title: fields.title,
      excerpt: fields.excerpt,
      bodyHtml: fields.bodyHtml,
      updatedAt: new Date().toISOString(),
    };
    try {
      writeMap(publishedFile, data.items);
    } catch (error) {
      fs.rmSync(tmp, { force: true });
      throw error;
    }
    fs.renameSync(tmp, page);
    const drafts = readMap(draftsFile);
    if (drafts.items[id]) {
      delete drafts.items[id];
      writeMap(draftsFile, drafts.items);
    }
    return data.items[id];
  }

  return {
    getDraft: (id) => getFrom(draftsFile, id),
    getPublished: (id) => getFrom(publishedFile, id),
    flags,
    saveDraft,
    savePublished,
    pageFile: (id) => articlePageFile(root, id),
  };
}
