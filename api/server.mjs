/**
 * 盛世普 · 站点服务（静态文件 + 互动统计 API）
 * ------------------------------------------------------------------
 * 单进程、零第三方依赖。一个容器同时做两件事：
 *   1. 提供 /site 下的静态文件（gzip + 缓存头，等价原来 nginx 的行为）
 *   2. 提供 /api/view、/api/vote、/api/stats 统计接口
 *
 * 环境变量：
 *   PORT       监听端口（默认 3000）
 *   SITE_DIR   静态文件目录（默认 /app/site）
 *   DATA_DIR   计数文件目录（默认 /data，需挂持久卷）
 * ------------------------------------------------------------------
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { createAdmin } from "./admin.mjs";
import { resolvePublishedArticle } from "./article-store.mjs";
import {
  convert as convertPromo,
  configured as promoConfigured,
  searchProducts,
  convertBySku,
  codeToSku,
} from "./promo.mjs";
import {
  convertTaobao,
  taobaoConfigured,
  searchTaobao,
} from "./taobao.mjs";

const PORT = Number(process.env.PORT || 3000);
const SITE_DIR = process.env.SITE_DIR || "/app/site";
const DATA_DIR = process.env.DATA_DIR || "/data";
const FILE = path.join(DATA_DIR, "counters.json");

const MAX_UID_PER_ARTICLE = 20000;
const BODY_LIMIT = 4 * 1024;
const RATE_LIMIT = 60;
const GZIP_MIN = 1024;

/* ---------------- 计数状态 ---------------- */

let state = { updatedAt: "", items: {} };
let dirty = false;
let flushTimer = null;

function ensureDataDir() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    // 若以 root 启动：持久卷挂载后属主是 root，需移交给运行用户后再降权，
    // 否则非 root 进程写不进去，计数只能留在内存里、重启即丢。
    if (typeof process.getuid === "function" && process.getuid() === 0) {
      const uid = Number(process.env.APP_UID || 1000);
      const gid = Number(process.env.APP_GID || 1000);
      try {
        fs.chownSync(DATA_DIR, uid, gid);
        if (fs.existsSync(FILE)) fs.chownSync(FILE, uid, gid);
        console.log(`[api] 已将 ${DATA_DIR} 属主移交给 ${uid}:${gid}`);
      } catch (e) {
        console.warn(`[api] 移交 ${DATA_DIR} 属主失败：${e.message}`);
      }
      try {
        process.setgid(gid);
        process.setuid(uid);
        console.log(`[api] 已降权到 ${uid}:${gid}`);
      } catch (e) {
        console.warn(`[api] 降权失败，继续以 root 运行：${e.message}`);
      }
    }
    fs.accessSync(DATA_DIR, fs.constants.W_OK);
    return true;
  } catch (e) {
    console.warn(`[api] ${DATA_DIR} 不可写（${e.message}），计数将不会持久化`);
    return false;
  }
}
const persistable = ensureDataDir();

function loadState() {
  try {
    const parsed = JSON.parse(fs.readFileSync(FILE, "utf8"));
    if (parsed && typeof parsed === "object" && parsed.items) state = parsed;
    console.log(`[api] 已载入 ${Object.keys(state.items).length} 条计数`);
  } catch (e) {
    if (e.code !== "ENOENT") console.warn("[api] 读取计数失败：", e.message);
  }
}

function writeState() {
  if (!persistable) return;
  const tmp = FILE + ".tmp";
  try {
    fs.writeFileSync(tmp, JSON.stringify(state), "utf8");
    fs.renameSync(tmp, FILE); // 原子替换
  } catch (e) {
    console.error("[api] 写计数失败：", e.message);
  }
}

function scheduleFlush() {
  dirty = true;
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    if (!dirty) return;
    dirty = false;
    writeState();
  }, 1500);
}

function flushNow() {
  if (!dirty) return;
  dirty = false;
  writeState();
}

function bucket(id) {
  if (!state.items[id]) state.items[id] = { v: 0, l: 0, d: 0, lu: {}, du: {} };
  const b = state.items[id];
  if (!b.lu) b.lu = {};
  if (!b.du) b.du = {};
  return b;
}

/* ---------------- 限流 ---------------- */

const hits = new Map();
function limited(ip) {
  const now = Date.now();
  let h = hits.get(ip);
  if (!h || now > h.resetAt) {
    h = { count: 0, resetAt: now + 60000 };
    hits.set(ip, h);
  }
  h.count++;
  return h.count > RATE_LIMIT;
}

/* ---------------- 工具 ---------------- */

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > BODY_LIMIT) {
        reject(new Error("payload too large"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("invalid json"));
      }
    });
    req.on("error", reject);
  });
}

function parseCookies(req) {
  const out = {};
  (req.headers.cookie || "").split(";").forEach((p) => {
    const i = p.indexOf("=");
    if (i < 0) return;
    out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

const clientIp = (req) => {
  const xf = req.headers["x-forwarded-for"];
  if (typeof xf === "string" && xf) return xf.split(",")[0].trim();
  return req.socket.remoteAddress || "unknown";
};

const validId = (id) => typeof id === "string" && /^[a-z0-9][a-z0-9-]{0,63}$/.test(id);

function sendJson(res, code, data, headers = {}) {
  const body = JSON.stringify(data);
  res.writeHead(code, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    ...headers,
  });
  res.end(body);
}

/* ---------------- 静态文件 ---------------- */

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

const COMPRESSIBLE = new Set([".html", ".js", ".mjs", ".css", ".json", ".xml", ".txt", ".svg", ".webmanifest"]);

function resolveFile(urlPath) {
  // 去掉查询串，阻止路径穿越
  let rel = decodeURIComponent(urlPath.split("?")[0]);
  if (rel === "/" || rel === "") rel = "/index.html";
  const full = path.normalize(path.join(SITE_DIR, rel));
  if (!full.startsWith(SITE_DIR)) return null;
  try {
    const st = fs.statSync(full);
    if (st.isDirectory()) {
      const idx = path.join(full, "index.html");
      return fs.existsSync(idx) ? idx : null;
    }
    return full;
  } catch {
    return null;
  }
}

function cacheHeader(ext, rel) {
  // 未做内容 hash，无法长缓存：HTML / 数据 / JS / CSS 一律要求回源校验，
  // 否则每次发布后要等缓存过期才生效（表现为「部署了但看不到变化」）。
  // 图片字体这类不常变的资源给短缓存。
  if (ext === ".html" || rel.startsWith("/data/")) return "no-cache";
  if (ext === ".js" || ext === ".mjs" || ext === ".css") return "no-cache";
  // txt / xml / webmanifest 同样每次发文都会变（llms.txt、sitemap.xml、
  // manifest.webmanifest 里都带篇文章数），而 CDN 会把 max-age 放大到 30 天，
  // 造成「部署了但 CDN 还返回旧数字」。这几个一律要求回源校验。
  if (ext === ".txt" || ext === ".xml" || ext === ".webmanifest") return "no-cache";
  return "public, max-age=600";
}

function serveStatic(req, res, urlPath) {
  // 后台发布的文章页在数据目录。有这份生成页时优先于仓库里的基线页，
  // 这样发布能在本机生效，而保存草稿不会改到读者看到的文件。
  const overlay = resolvePublishedArticle(DATA_DIR, urlPath);
  // 找不到的路径返回 404，不再把首页当成成功页面。
  // 首页 / 仍由 resolveFile 映射到 index.html。
  let file = overlay || resolveFile(urlPath);
  let status = 200;
  if (!file) {
    const missing = path.join(SITE_DIR, "404.html");
    if (fs.existsSync(missing)) {
      file = missing;
      status = 404;
    } else {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      return res.end("404 Not Found");
    }
  }

  const ext = path.extname(file).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  const rel = overlay ? urlPath.split("?")[0] : file.slice(SITE_DIR.length);
  const headers = {
    "content-type": type,
    "cache-control": cacheHeader(ext, rel),
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
  };

  let body;
  try {
    body = fs.readFileSync(file);
  } catch {
    res.writeHead(500);
    return res.end("500");
  }

  const accepts = String(req.headers["accept-encoding"] || "");
  if (COMPRESSIBLE.has(ext) && body.length >= GZIP_MIN && /\bgzip\b/.test(accepts)) {
    body = zlib.gzipSync(body, { level: 6 });
    headers["content-encoding"] = "gzip";
    headers.vary = "Accept-Encoding";
  }
  headers["content-length"] = body.length;
  res.writeHead(status, headers);
  if (req.method === "HEAD") return res.end();
  res.end(body);
}

/* ---------------- API ---------------- */

async function handleApi(req, res, url) {
  const p = url.pathname.replace(/\/+$/, "");

  if (p === "/api/health") return sendJson(res, 200, { ok: true });

  // 查券转换：读者粘贴京东商品链接，服务端用联盟接口转成自己的推广链接。
  // 密钥只在服务端；前端拿到的只有一条链接。
  if (p === "/api/promo/convert") {
    if (req.method !== "POST") return sendJson(res, 405, { ok: false, message: "method not allowed" });
    if (limited(clientIp(req))) {
      return sendJson(res, 429, { ok: false, message: "请求太频繁了，过一分钟再试。" });
    }
    let body;
    try {
      body = await readBody(req);
    } catch (e) {
      return sendJson(res, 400, { ok: false, message: e.message });
    }
    const platform = String(body.platform || "jd");
    const input = typeof body.input === "string" ? body.input : "";
    // 平台分流：淘宝走自己的转链模块（淘口令/短链），其余目前只有京东
    const out = platform === "taobao"
      ? await convertTaobao({ input })
      : await convertPromo({ platform, input });
    return sendJson(res, out.ok ? 200 : 400, out);
  }

  // 前端可据此判断是否放出转换器 UI
  if (p === "/api/promo/status" && req.method === "GET") {
    return sendJson(res, 200, {
      ok: true,
      enabled: promoConfigured(),
      taobao: taobaoConfigured(),
    });
  }

  // 商品检索：读者输入商品名 / SKU / 京东链接，返回图、标题、券信息与跳转地址。
  // 走服务端自建索引（keyword 参数被联盟接口忽略，只能本地查）。
  if (p === "/api/promo/search" && req.method === "GET") {
    if (limited(clientIp(req))) {
      return sendJson(res, 429, { ok: false, message: "请求太频繁了，过一分钟再试。" });
    }
    // 淘宝平台：走官方「物料搜索·升级版」，返回带合法联盟链接的商品
    if (url.searchParams.get("platform") === "taobao") {
      const tb = await searchTaobao(
        url.searchParams.get("q") || "",
        Math.min(Math.max(Number(url.searchParams.get("limit") || 8), 1), 20)
      );
      return sendJson(res, tb.ok ? 200 : 400, tb, { "cache-control": "no-store" });
    }
    const out = await searchProducts(url.searchParams.get("q") || "", {
      limit: Math.min(Math.max(Number(url.searchParams.get("limit") || 8), 1), 20),
    });
    return sendJson(res, out.ok ? 200 : 400, out, { "cache-control": "no-store" });
  }

  // 取推广链接文本（JSON），给页面「查看/复制链接」用。
  // 取链接文本（JSON），给页面「复制链接」用；点击跳转走本站短链 /g/<code>。
  if (p === "/api/promo/link" && req.method === "GET") {
    if (limited(clientIp(req))) {
      return sendJson(res, 429, { ok: false, message: "请求太频繁了，过一分钟再试。" });
    }
    const out = await convertBySku(url.searchParams.get("sku") || "");
    return sendJson(res, out.ok ? 200 : 400, out, { "cache-control": "no-store" });
  }

  // 点击跳转：检索结果给的是 sku，点击时才按 SKU 现算链接再 302 过去。
  // 这样页面上不直接暴露 union-click 长链。
  if (p === "/api/stats" && req.method === "GET") {
    const ids = (url.searchParams.get("ids") || "").split(",").filter(validId);
    const items = {};
    const src = ids.length ? ids : Object.keys(state.items);
    src.forEach((id) => {
      const b = state.items[id];
      items[id] = b ? { v: b.v, l: b.l, d: b.d } : { v: 0, l: 0, d: 0 };
    });
    return sendJson(res, 200, { updatedAt: state.updatedAt, items });
  }

  if (req.method !== "POST") return sendJson(res, 405, { error: "method not allowed" });

  if (limited(clientIp(req))) return sendJson(res, 429, { error: "too many requests" });

  const cookies = parseCookies(req);
  let uid = cookies.sp_uid;
  const extra = {};
  if (!uid || !/^[a-f0-9]{16}$/.test(String(uid))) {
    uid = crypto.randomBytes(8).toString("hex");
    extra["set-cookie"] = `sp_uid=${uid}; Path=/; Max-Age=63072000; SameSite=Lax`;
  }

  let body;
  try {
    body = await readBody(req);
  } catch (e) {
    return sendJson(res, 400, { error: e.message });
  }

  if (p === "/api/view") {
    if (!validId(body.id)) return sendJson(res, 400, { error: "invalid id" });
    const b = bucket(body.id);
    b.v++;
    state.updatedAt = new Date().toISOString();
    scheduleFlush();
    return sendJson(res, 200, { id: body.id, v: b.v, l: b.l, d: b.d }, extra);
  }

  if (p === "/api/vote") {
    if (!validId(body.id)) return sendJson(res, 400, { error: "invalid id" });
    const dir = Number(body.dir);
    if (![1, -1, 0].includes(dir)) return sendJson(res, 400, { error: "invalid dir" });

    const b = bucket(body.id);
    // 先撤销该用户的既有投票，再按 dir 落新票
    if (b.lu[uid]) {
      delete b.lu[uid];
      b.l = Math.max(0, b.l - 1);
    }
    if (b.du[uid]) {
      delete b.du[uid];
      b.d = Math.max(0, b.d - 1);
    }

    let mine = 0;
    if (dir === 1 && Object.keys(b.lu).length < MAX_UID_PER_ARTICLE) {
      b.lu[uid] = 1;
      b.l++;
      mine = 1;
    } else if (dir === -1 && Object.keys(b.du).length < MAX_UID_PER_ARTICLE) {
      b.du[uid] = 1;
      b.d++;
      mine = -1;
    }

    state.updatedAt = new Date().toISOString();
    scheduleFlush();
    return sendJson(res, 200, { id: body.id, v: b.v, l: b.l, d: b.d, mine }, extra);
  }

  return sendJson(res, 404, { error: "not found" });
}

/* ---------------- 启动 ---------------- */

loadState();

// 管理后台：凭据从环境变量读取（ADMIN_PHONE / ADMIN_CODE），不落在代码里
const adminHandler = createAdmin({
  dataDir: DATA_DIR,
  siteDir: SITE_DIR,
  getCounters: () => state,
});

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  // 本站短链：/g/<code> → 解码出商品编号 → 现算联盟链接 → 302 跳转。
  // 放在 API 之前：短链是给站外用的，不属于 /api/。
  const shortCode = /^\/g\/([a-z]{6,24})$/i.exec(url.pathname);
  if (shortCode) {
    // 短链会贴到站外公开传播；每击中一次 = 调一次联盟接口，
    // 不限流的话一个被刷的链接就能把当天配额打光。
    const ip = clientIp(req);
    if (limited(ip)) {
      console.warn("[short] 限流：", ip);
      res.writeHead(302, { location: "/", "cache-control": "no-store" });
      return res.end();
    }
    const sku = codeToSku(shortCode[1]);
    if (!sku) {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      return res.end("404 Not Found");
    }
    convertBySku(sku)
      .then((out) => {
        if (!out.ok) {
          res.writeHead(302, { location: "/", "cache-control": "no-store" });
          return res.end();
        }
        // 302 而非 301：联盟链接虽长期有效，但转链是实时算的，保留缓存不可控
        res.writeHead(302, { location: out.shortUrl, "cache-control": "no-store" });
        return res.end();
      })
      .catch((e) => {
        console.error("[short] 跳转失败：", e.message);
        res.writeHead(302, { location: "/", "cache-control": "no-store" });
        res.end();
      });
    return;
  }

  // 管理后台页面与接口优先匹配
  if (url.pathname === "/admin" || url.pathname.startsWith("/api/admin/") || url.pathname === "/api/featured") {
    adminHandler(req, res, url).catch((e) => {
      console.error("[admin] 出错：", e);
      if (!res.headersSent) sendJson(res, 500, { error: "internal error" });
    });
    return;
  }

  if (url.pathname.startsWith("/api/")) {
    handleApi(req, res, url).catch((e) => {
      console.error("[api] 出错：", e);
      if (!res.headersSent) sendJson(res, 500, { error: "internal error" });
    });
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405);
    return res.end();
  }
  serveStatic(req, res, url.pathname);
});

server.listen(PORT, () => {
  console.log(`[app] 监听 :${PORT}`);
  console.log(`[app] 静态目录 ${SITE_DIR}`);
  console.log(`[app] 计数文件 ${FILE}${persistable ? "" : "（不可写，仅内存）"}`);
});

const shutdown = () => {
  flushNow();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000);
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);