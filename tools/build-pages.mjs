#!/usr/bin/env node
/**
 * 盛世普 · 静态页生成器（本地 SEO 增强版）
 * ------------------------------------------------------------------
 * 基线：GitHub 641054316-jpg/shengsipu@155c2f4 的 tools/build-pages.mjs
 * 相对上游新增（避免以后新增文章冲掉本地修复）：
 *  1) 「继续读」改为同系列上一篇/下一篇，并链到 /s/<系列>.html
 *  2) 生成可收录目录页 /c/<大类>.html、/s/<系列>.html
 *  3) 生成 about.html（内容原则）
 *  4) sitemap 纳入目录页、关于页、/routes/*.html
 *  5) 生成 data/articles-index.js（无正文，供首页减负）
 *  6) 页脚加入目录与关于链接
 *
 * 用法：
 *   node tools/build-pages.mjs
 *   SITE_DIR=/path/to/site node tools/build-pages.mjs
 * ------------------------------------------------------------------
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_DIR = process.env.SITE_DIR
  ? path.resolve(process.env.SITE_DIR)
  : fs.existsSync(path.join(ROOT, "site", "data"))
    ? path.join(ROOT, "site")
    : path.join(ROOT, "src-latest", "site");
const DATA = path.join(SITE_DIR, "data");
const OUT = path.join(SITE_DIR, "a");
const SITE = "https://shengsipu.com";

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

const artFiles = fs.readdirSync(DATA).filter((f) => /^articles(?!-index).*\.js$/.test(f));
const win = load(artFiles.concat(["series.js", "sites.js"]));

const shareIconsPath = path.join(SITE_DIR, "assets", "js", "share-icons.js");
if (fs.existsSync(shareIconsPath)) {
  const ctx = vm.createContext({ window: win });
  vm.runInContext(fs.readFileSync(shareIconsPath, "utf8"), ctx, { filename: shareIconsPath });
}
const shareButtons = () =>
  typeof win.shareButtonsHTML === "function" ? win.shareButtonsHTML() : "";

const articles = [];
const seen = {};
const srcOf = {};
for (const k of Object.keys(win)) {
  if (k !== "ARTICLES" && !k.startsWith("ARTICLES_")) continue;
  const s = win[k];
  if (!s || !Array.isArray(s.articles)) continue;
  for (const a of s.articles) {
    if (seen[a.id]) continue;
    seen[a.id] = 1;
    articles.push(a);
    srcOf[a.id] = k;
  }
}
const seriesList = (win.SERIES_DATA || {}).catalog || [];
const categories = ((win.SITES_DATA || {}).categories) || [];
const seriesById = (id) => seriesList.find((s) => s.id === id) || null;
const siteMeta = (win.SITES_DATA || {}).site || {};
const ICP = siteMeta.icp || "";
const SITE_NAME = siteMeta.name || "盛世普";
const SITE_DOMAIN = siteMeta.domain || "shengsipu.com";
const N = articles.length;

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

function relatedFor(a) {
  const ser = seriesOf(a);
  const pool = ser
    ? articles.filter((x) => seriesOf(x) && seriesOf(x).id === ser.id)
    : articles.filter((x) => x.cat === a.cat);
  const idx = pool.findIndex((x) => x.id === a.id);
  const out = [];
  if (idx > 0) out.push(pool[idx - 1]);
  if (idx >= 0 && idx < pool.length - 1) out.push(pool[idx + 1]);
  for (const x of pool) {
    if (out.length >= 3) break;
    if (x.id === a.id) continue;
    if (!out.some((y) => y.id === x.id)) out.push(x);
  }
  return out.slice(0, 3);
}

const cssHref = fs.existsSync(path.join(SITE_DIR, "assets/css/style-20261213b.css"))
  ? "/assets/css/style-20261213b.css"
  : fs.existsSync(path.join(SITE_DIR, "assets/css/style-20261213.css"))
    ? "/assets/css/style-20261213.css"
    : "/assets/css/style.css";
const favicon = fs.existsSync(path.join(SITE_DIR, "favicon-20261213.ico"))
  ? "/favicon-20261213.ico"
  : "/favicon.ico";
const votesJs = fs.existsSync(path.join(SITE_DIR, "assets/js/votes-20261213b.js"))
  ? "/assets/js/votes-20261213b.js"
  : fs.existsSync(path.join(SITE_DIR, "assets/js/votes-20261213.js"))
    ? "/assets/js/votes-20261213.js"
  : "/assets/js/votes.js";
const icon512 = fs.existsSync(path.join(SITE_DIR, "assets/icon-512-20261213.png"))
  ? "/assets/icon-512-20261213.png"
  : "/assets/icon-512.png";

function footerNav() {
  const cats = categories.map((c) => `<a href="/c/${c.id}.html">${esc(c.name)}</a>`).join(" · ");
  return `<footer class="site-footer">
  <p><a href="/">首页</a> · ${cats} · <a href="/about.html">关于与内容原则</a> · <a href="/routes/save-small-start.html">省小钱起步</a></p>
  <p>© 2026 ${esc(SITE_NAME)} · ${esc(SITE_DOMAIN)} · 消除信息差，过有品质的生活</p>
  ${ICP ? `<p><a href="https://beian.miit.gov.cn/" target="_blank" rel="nofollow noopener">${esc(ICP)}</a></p>` : ""}
</footer>`;
}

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
        `<a class="news" href="/a/${esc(r.id)}.html"><div class="news__meta"><span class="news__cat">${esc(
          r.cat
        )}</span><span>${esc(r.date)}</span></div><h3 class="news__title">${esc(
          r.title
        )}</h3><p class="news__desc">${esc(r.excerpt)}</p></a>`
    )
    .join("");
  const serLink = ser
    ? `<a class="serlink" style="color:${esc(ser.color || "#12a594")}" href="/s/${esc(ser.id)}.html">所属系列：${esc(ser.name)} ›</a>`
    : "";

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
      logo: { "@type": "ImageObject", url: SITE + icon512 },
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
<link rel="icon" href="${favicon}">
<link rel="stylesheet" href="${cssHref}">
<script defer src="/assets/js/share.js"></script>
<script defer src="${votesJs}"></script>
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
      <span>${esc(a.date)}</span><span>·</span><span>${esc(a.read || "3 分钟")}</span>
    </div>
    ${tags ? `<div class="art__tags">${tags}</div>` : ""}
    ${serLink}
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
    ${ser ? `<p class="artpage__series"><a href="/s/${esc(ser.id)}.html">查看系列目录：${esc(ser.name)} ›</a></p>` : ""}
  </div>
</main>
${footerNav()}
<div class="toast" id="toast" role="status" aria-live="polite"></div>
</div>
</body>
</html>
`;
}

function catalogHead(title, desc, url) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | 盛世普</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${url}">
<link rel="icon" href="${favicon}">
<link rel="stylesheet" href="${cssHref}">
</head>`;
}

const item = (a) =>
  `<a class="news" href="/a/${a.id}.html"><div class="news__meta"><span class="news__cat">${esc(a.cat)}</span><span>${esc(a.date)}</span></div><h3 class="news__title">${esc(a.title)}</h3><p class="news__desc">${esc(a.excerpt)}</p></a>`;

/* ---------- 文章页 ---------- */
fs.mkdirSync(OUT, { recursive: true });
let written = 0;
for (const a of articles) {
  fs.writeFileSync(path.join(OUT, `${a.id}.html`), page(a, relatedFor(a)), "utf8");
  written++;
}

/* ---------- 目录页 ---------- */
fs.mkdirSync(path.join(SITE_DIR, "c"), { recursive: true });
fs.mkdirSync(path.join(SITE_DIR, "s"), { recursive: true });
const extraUrls = [];

for (const c of categories) {
  const list = articles.filter((a) => a.cat === c.name);
  const sers = seriesList.filter((s) => list.some((a) => seriesOf(a) && seriesOf(a).id === s.id));
  const misc = list.filter((a) => !seriesOf(a));
  const url = `${SITE}/c/${c.id}.html`;
  let body = `<body><div class="app"><main class="main">
  <a class="artpage__back" href="/">‹ 返回盛世普首页</a>
  <div class="cathead" style="--cat-color:${esc(c.color)}"><div class="cathead__tag">${esc(c.tagline)}</div><h1 class="cathead__name">${esc(c.name)}</h1><p class="cathead__desc">${esc(c.desc)}</p></div>
`;
  for (const s of sers) {
    const sa = list.filter((a) => seriesOf(a) && seriesOf(a).id === s.id);
    body += `  <section class="section"><div class="section__head"><h2 class="section__title"><span class="dot" style="background:${esc(s.color)}"></span>${esc(s.name)} · ${sa.length}</h2><a class="section__more" href="/s/${s.id}.html">系列页 ›</a></div><div class="news-list">${sa.map(item).join("")}</div></section>
`;
  }
  if (misc.length) {
    body += `  <section class="section"><div class="section__head"><h2 class="section__title"><span class="dot"></span>其他攻略 · ${misc.length}</h2></div><div class="news-list">${misc.map(item).join("")}</div></section>
`;
  }
  if (c.id === "save-small") {
    body += `  <p><a href="/routes/save-small-start.html">省小钱起步路线 ›</a></p>
`;
  }
  body += `</main>
${footerNav()}
</div></body></html>
`;
  fs.writeFileSync(
    path.join(SITE_DIR, "c", c.id + ".html"),
    catalogHead(`${c.name}：${c.tagline}攻略目录`, `${c.name}（${c.tagline}）：${c.desc} 共 ${list.length} 篇攻略。`, url) + "\n" + body
  );
  extraUrls.push(url);
}

for (const s of seriesList) {
  const list = articles.filter((a) => seriesOf(a) && seriesOf(a).id === s.id);
  if (!list.length) continue;
  const cat = categories.find((c) => c.name === list[0].cat);
  const url = `${SITE}/s/${s.id}.html`;
  const body = `<body><div class="app"><main class="main">
  <a class="artpage__back" href="/c/${cat ? cat.id : "save-small"}.html">‹ 返回${esc(cat ? cat.name : "栏目")}</a>
  <div class="cathead" style="--cat-color:${esc(s.color)}"><div class="cathead__tag">${esc(s.tagline || "")}</div><h1 class="cathead__name">${esc(s.name)}</h1><p class="cathead__desc">${esc(s.desc || "")}</p></div>
  <section class="section"><div class="section__head"><h2 class="section__title"><span class="dot"></span>系列文章 · ${list.length}</h2></div><div class="news-list">${list.map(item).join("")}</div></section>
</main>
${footerNav()}
</div></body></html>
`;
  fs.writeFileSync(
    path.join(SITE_DIR, "s", s.id + ".html"),
    catalogHead(`${s.name}系列：${s.tagline || "攻略"}`, `${s.name}：${s.desc || ""} 共 ${list.length} 篇。`, url) + "\n" + body
  );
  extraUrls.push(url);
}

/* ---------- about ---------- */
{
  const url = `${SITE}/about.html`;
  const body = `<body><div class="app"><main class="main">
  <a class="artpage__back" href="/">‹ 返回盛世普首页</a>
  <h1 class="arttitle">关于盛世普与内容原则</h1>
  <div class="abody">
  <p>盛世普（shengsipu.com）是移动端资讯与攻略门户。网站围绕个人与家庭的「钱与生活」，把散落各处的官方渠道、规则与避坑方法整理成一篇篇可执行的图文攻略。</p>
  <h3>栏目</h3>
  <ul>${categories.map((c) => `<li><a href="/c/${c.id}.html">${esc(c.name)}</a>：${esc(c.tagline)}</li>`).join("")}</ul>
  <h3>内容原则</h3>
  <ul>
    <li>不写「日入 XXX」「稳赚不赔」等无法核实的承诺。</li>
    <li>投资、保险类内容不构成投资建议或投保建议，决策请以官方材料与持牌机构意见为准。</li>
    <li>涉及平台规则、补贴、优惠的事实，优先引用官方帮助页或政府公开文件，并注明取用日期。</li>
  </ul>
  <h3>推广与广告标注</h3>
  <p>如文中放置联盟或推广链接，将明确标注为广告/推广。（站长补充具体标注方式）</p>
  <h3>联系方式</h3>
  <p>待站长补充。</p>
  <p>当前站内原创攻略约 ${N} 篇（生成时统计）。</p>
  </div>
</main>
${footerNav()}
</div></body></html>
`;
  fs.writeFileSync(
    path.join(SITE_DIR, "about.html"),
    catalogHead("关于盛世普与内容原则", "盛世普内容原则、栏目说明与联系方式。", url) + "\n" + body
  );
  extraUrls.push(url);
}

/* ---------- articles-index（无正文） ---------- */
{
  const groups = {};
  for (const a of articles) {
    const { bodyHtml, links, ...rest } = a;
    const k = srcOf[a.id] || "ARTICLES_DATA";
    (groups[k] = groups[k] || []).push(rest);
  }
  let out =
    "/** 首页/列表用：文章元数据，不含正文 bodyHtml。由 tools/build-pages.mjs 生成。 */\n";
  for (const [k, v] of Object.entries(groups)) {
    out += `window.${k} = { articles: ${JSON.stringify(v)} };\n`;
  }
  fs.writeFileSync(path.join(DATA, "articles-index.js"), out);
}

/* ---------- sitemap ---------- */
const routeDir = path.join(SITE_DIR, "routes");
const routeUrls = [];
if (fs.existsSync(routeDir)) {
  for (const f of fs.readdirSync(routeDir).filter((x) => x.endsWith(".html"))) {
    routeUrls.push(`${SITE}/routes/${f}`);
  }
}
const today = new Date().toISOString().slice(0, 10);
const urls = [
  `<url><loc>${SITE}/</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>`,
]
  .concat(
    articles.map(
      (a) =>
        `<url><loc>${SITE}/a/${esc(a.id)}.html</loc><lastmod>${normDate(
          a.date
        )}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`
    )
  )
  .concat(
    extraUrls.map(
      (u) =>
        `<url><loc>${u}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`
    )
  )
  .concat(
    routeUrls.map(
      (u) =>
        `<url><loc>${u}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`
    )
  )
  .join("\n  ");

fs.writeFileSync(
  path.join(SITE_DIR, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${urls}\n</urlset>\n`,
  "utf8"
);

console.log(`✅ 生成 ${written} 个静态页 → ${OUT}`);
console.log(`✅ 目录页 c=${categories.length} s=${seriesList.filter((s) => articles.some((a) => seriesOf(a) && seriesOf(a).id === s.id)).length} + about`);
console.log(`✅ articles-index.js（${N} 篇元数据）`);
console.log(`✅ sitemap.xml 共 ${articles.length + 1 + extraUrls.length + routeUrls.length} 条 URL`);
console.log(`SITE_DIR=${SITE_DIR}`);
