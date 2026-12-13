#!/usr/bin/env node
/**
 * 盛世普 · 静态文章页生成器
 * ------------------------------------------------------------------
 * 从 site/data/ 读取全部文章数据，为每篇生成 site/a/<id>.html，
 * 并同步重建 site/sitemap.xml。
 *
 * 用法：node tools/build-pages.mjs
 * ------------------------------------------------------------------
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(import.meta.dirname, "..");
const SITE_DIR = path.join(ROOT, "site");
const DATA = path.join(SITE_DIR, "data");
const OUT = path.join(SITE_DIR, "a");
const SITE = "https://shengsipu.com";

/* ---------- 载入数据 ---------- */
function load(files) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const f of files) {
    const p = path.join(DATA, f);
    if (!fs.existsSync(p)) continue;
    vm.runInContext(fs.readFileSync(p, "utf8"), ctx, { filename: p });
  }
  return ctx.window;
}

const artFiles = fs.readdirSync(DATA).filter((f) => /^articles.*\.js$/.test(f));
const win = load(artFiles.concat(["series.js", "sites.js"]));

// 载入分享图标组件（与前端同一份），静态页复用同一套图标
const shareIconsPath = path.join(SITE_DIR, "assets", "js", "share-icons.js");
if (fs.existsSync(shareIconsPath)) {
  const ctx = vm.createContext({ window: win });
  vm.runInContext(fs.readFileSync(shareIconsPath, "utf8"), ctx, { filename: shareIconsPath });
}
const shareButtons = () =>
  typeof win.shareButtonsHTML === "function" ? win.shareButtonsHTML() : "";

const articles = [];
const seen = {};
for (const k of Object.keys(win)) {
  if (k !== "ARTICLES" && !k.startsWith("ARTICLES_")) continue;
  const s = win[k];
  if (!s || !Array.isArray(s.articles)) continue;
  for (const a of s.articles) {
    if (seen[a.id]) continue;
    seen[a.id] = 1;
    articles.push(a);
  }
}
const seriesList = (win.SERIES_DATA || {}).catalog || [];
const seriesById = (id) => seriesList.find((s) => s.id === id) || null;

// 页脚信息与站点同源（data/sites.js），避免备案号出现两份
const siteMeta = (win.SITES_DATA || {}).site || {};
const ICP = siteMeta.icp || "";
const SITE_NAME = siteMeta.name || "盛世普";
const SITE_DOMAIN = siteMeta.domain || "shengsipu.com";

/* ---------- 工具 ---------- */
const esc = (s) =>
  String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const normDate = (d) => (/^\d{2}-\d{2}$/.test(d || "") ? "2026-" + d : d || "");

function seriesOf(a) {
  if (a.series) return seriesById(a.series);
  return a.cat === "省小钱" ? seriesById("cashback") : null;
}

/* ---------- 页面模板 ---------- */
function page(a, related) {
  const ser = seriesOf(a);
  const tags = (a.tags || []).map((t) => `<span>${esc(t)}</span>`).join("");
  const links = (a.links || [])
    .map(
      (l) =>
        `<a class="alink" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(
          l.name
        )}</span><span class="arr">前往 ›</span></a>`
    )
    .join("");
  const rel = related
    .map(
      (r) =>
        `<a class="news" href="${SITE}/a/${esc(r.id)}.html"><div class="news__meta"><span class="news__cat">${esc(
          r.cat
        )}</span><span>${esc(r.date)}</span></div><h3 class="news__title">${esc(
          r.title
        )}</h3><p class="news__desc">${esc(r.excerpt)}</p></a>`
    )
    .join("");

  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.excerpt,
    datePublished: normDate(a.date),
    inLanguage: "zh-CN",
    author: { "@type": "Organization", name: "盛世普" },
    publisher: {
      "@type": "Organization",
      name: "盛世普",
      logo: { "@type": "ImageObject", url: SITE + "/assets/icon-512-20261213.png" },
    },
    mainEntityOfPage: `${SITE}/a/${a.id}.html`,
    image: `${SITE}/${a.cover}`,
    articleSection: a.cat,
  };

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(a.title)} | 盛世普</title>
<meta name="description" content="${esc(a.excerpt)}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${SITE}/a/${esc(a.id)}.html">
<meta property="og:type" content="article">
<meta property="og:site_name" content="盛世普">
<meta property="og:title" content="${esc(a.title)}">
<meta property="og:description" content="${esc(a.excerpt)}">
<meta property="og:url" content="${SITE}/a/${esc(a.id)}.html">
<meta property="og:image" content="${SITE}/${esc(a.cover)}">
<meta property="article:section" content="${esc(a.cat)}">
<link rel="icon" href="/favicon-20261213.ico">
<link rel="stylesheet" href="/assets/css/style-20261213b.css">
<script defer src="/assets/js/share.js"></script>
<script defer src="/assets/js/votes-20261213b.js"></script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<div class="app">
<main class="main">
  <div class="artpage" data-page-article="${esc(a.id)}">
    <a class="artpage__back" href="/">‹ 返回盛世普首页</a>
    <div class="artcover"><img src="/${esc(a.cover)}" alt="${esc(a.title)}"></div>
    <h1 class="arttitle">${esc(a.title)}</h1>
    <div class="artmeta">
      <span class="news__cat">${esc(a.cat)}</span>
      <span>${esc(a.date)}</span><span>·</span><span>${esc(a.read || "")}</span>
    </div>
    <div class="art__tags">${tags}</div>
    ${
      ser
        ? `<a class="serlink" style="color:${esc(ser.color)}" href="${SITE}/#articles">所属系列：${esc(
            ser.name
          )} ›</a>`
        : ""
    }
    <div class="abody">${a.bodyHtml || ""}</div>
    <div class="vote" data-vote-id="${esc(a.id)}">
      <button class="vote__btn vote__up" type="button" data-vote="1" aria-pressed="false" aria-label="有帮助">👍 <span class="vote__n">0</span></button>
      <button class="vote__btn vote__down" type="button" data-vote="-1" aria-pressed="false" aria-label="没帮助">👎 <span class="vote__n">0</span></button>
      <span class="vote__views">0 次浏览</span>
    </div>
    <section class="section"><div class="share" data-share-root data-share-url="${SITE}/a/${esc(
      a.id
    )}.html" data-share-title="${esc(a.title)}" data-share-desc="${esc(
      a.excerpt
    )}"><span class="share__label">分享</span>${shareButtons()}</div></section>
    ${
      links
        ? `<section class="section"><div class="section__head"><h2 class="section__title"><span class="dot"></span>官方入口</h2></div><div class="alinks">${links}</div></section>`
        : ""
    }
    ${
      rel
        ? `<section class="section"><div class="section__head"><h2 class="section__title"><span class="dot"></span>继续读</h2></div><div class="news-list">${rel}</div></section>`
        : ""
    }
  </div>
</main>
<footer class="site-footer">
  <p>© 2026 ${esc(SITE_NAME)} · ${esc(SITE_DOMAIN)} · 消除信息差，过有品质的生活</p>
  ${ICP ? `<p><a href="https://beian.miit.gov.cn/" target="_blank" rel="nofollow noopener">${esc(ICP)}</a></p>` : ""}
</footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
</div>
</body>
</html>
`;
}

/* ---------- 生成 ---------- */
fs.mkdirSync(OUT, { recursive: true });

let written = 0;
for (const a of articles) {
  const related = articles.filter((x) => x.id !== a.id && x.cat === a.cat).slice(0, 3);
  fs.writeFileSync(path.join(OUT, `${a.id}.html`), page(a, related), "utf8");
  written++;
}

/* ---------- sitemap ---------- */
const urls = [
  `<url><loc>${SITE}/</loc><lastmod>2026-12-13</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>`,
]
  .concat(
    articles.map(
      (a) =>
        `<url><loc>${SITE}/a/${esc(a.id)}.html</loc><lastmod>${normDate(
          a.date
        )}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`
    )
  )
  .join("\n  ");

fs.writeFileSync(
  path.join(SITE_DIR, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${urls}\n</urlset>\n`,
  "utf8"
);

console.log(`✅ 生成 ${written} 个静态页 → site/a/`);
console.log(`✅ sitemap.xml 共 ${articles.length + 1} 条 URL`);