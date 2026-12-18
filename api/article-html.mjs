/**
 * 盛世普 · 文章目录与文章页渲染
 * ------------------------------------------------------------------
 * 与 tools/build-pages.mjs 共用这一份：读 site/data 里的正文来源，
 * 用 assets/js/html-sanitize.js 清洗 bodyHtml，再套上现有文章页模板。
 * 管理后台的预览和发布也走这里，避免两套版式。
 * ------------------------------------------------------------------
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const SITE = "https://shengsipu.com";

const cache = new Map();

function loadWindow(files) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const file of files) {
    if (!fs.existsSync(file)) continue;
    vm.runInContext(fs.readFileSync(file, "utf8"), ctx, { filename: file });
  }
  return ctx.window;
}

export function loadSanitizer(siteDir) {
  const file = path.join(siteDir, "assets", "js", "html-sanitize.js");
  const sandbox = { module: { exports: {} } };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(file, "utf8"), sandbox, { filename: file });
  const fn = sandbox.module && sandbox.module.exports && sandbox.module.exports.sanitizeArticleHtml;
  if (typeof fn !== "function") throw new Error("找不到 sanitizeArticleHtml");
  return fn;
}

function build(siteDir) {
  const dataDir = path.join(siteDir, "data");
  const artFiles = fs
    .readdirSync(dataDir)
    .filter((f) => /^articles(?!-index).*\.js$/.test(f))
    .map((f) => path.join(dataDir, f));
  const win = loadWindow(artFiles.concat([path.join(dataDir, "series.js"), path.join(dataDir, "sites.js")]));
  const shareIconsPath = path.join(siteDir, "assets", "js", "share-icons.js");
  if (fs.existsSync(shareIconsPath)) {
    const ctx = vm.createContext({ window: win });
    vm.runInContext(fs.readFileSync(shareIconsPath, "utf8"), ctx, { filename: shareIconsPath });
  }

  const articles = [];
  const seen = {};
  const srcOf = {};
  for (const key of Object.keys(win)) {
    if (key !== "ARTICLES" && !key.startsWith("ARTICLES_")) continue;
    const group = win[key];
    if (!group || !Array.isArray(group.articles)) continue;
    for (const article of group.articles) {
      if (!article || seen[article.id]) continue;
      seen[article.id] = 1;
      articles.push(article);
      srcOf[article.id] = key;
    }
  }

  const seriesList = (win.SERIES_DATA || {}).catalog || [];
  const categories = (win.SITES_DATA || {}).categories || [];
  const seriesById = (id) => seriesList.find((s) => s.id === id) || null;
  const siteMeta = (win.SITES_DATA || {}).site || {};
  const icp = siteMeta.icp || "";
  const siteName = siteMeta.name || "盛世普";
  const siteDomain = siteMeta.domain || "shengsipu.com";
  const sanitize = loadSanitizer(siteDir);

  const cssHref = fs.existsSync(path.join(siteDir, "assets/css/style-20261213b.css"))
    ? "/assets/css/style-20261213b.css"
    : fs.existsSync(path.join(siteDir, "assets/css/style-20261213.css"))
      ? "/assets/css/style-20261213.css"
      : "/assets/css/style.css";
  const favicon = fs.existsSync(path.join(siteDir, "favicon-20261213.ico"))
    ? "/favicon-20261213.ico"
    : "/favicon.ico";
  const votesJs = fs.existsSync(path.join(siteDir, "assets/js/votes-20261213b.js"))
    ? "/assets/js/votes-20261213b.js"
    : fs.existsSync(path.join(siteDir, "assets/js/votes-20261213.js"))
      ? "/assets/js/votes-20261213.js"
      : "/assets/js/votes.js";
  const icon512 = fs.existsSync(path.join(siteDir, "assets/icon-512-20261213.png"))
    ? "/assets/icon-512-20261213.png"
    : "/assets/icon-512.png";

  const shareButtons = () => (typeof win.shareButtonsHTML === "function" ? win.shareButtonsHTML() : "");

  const esc = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const normDate = (d) => (/^\d{2}-\d{2}$/.test(d || "") ? "2026-" + d : d || "");

  function seriesOf(article) {
    if (article.series) return seriesById(article.series);
    return article.cat === "省小钱" ? seriesById("cashback") : null;
  }

  function relatedFor(article) {
    const series = seriesOf(article);
    const pool = series
      ? articles.filter((item) => seriesOf(item) && seriesOf(item).id === series.id)
      : articles.filter((item) => item.cat === article.cat);
    const idx = pool.findIndex((item) => item.id === article.id);
    const out = [];
    if (idx > 0) out.push(pool[idx - 1]);
    if (idx >= 0 && idx < pool.length - 1) out.push(pool[idx + 1]);
    for (const item of pool) {
      if (out.length >= 3) break;
      if (item.id === article.id) continue;
      if (!out.some((picked) => picked.id === item.id)) out.push(item);
    }
    return out.slice(0, 3);
  }

  // catName 为空时不加「返回本栏目」；有值时把它放最前，便于从文章回到所属分类
  function footerNav(catName) {
    const current = catName ? categories.find((c) => c.name === catName) : null;
    const back = current
      ? `<a href="/c/${esc(current.id)}.html">‹ 返回${esc(current.name)}栏目</a> · `
      : "";
    const cats = categories.map((c) => `<a href="/c/${c.id}.html">${esc(c.name)}</a>`).join(" · ");
    return `<footer class="site-footer">
  <p>${back}<a href="/">首页</a> · ${cats} · <a href="/routes/save-small-start.html">省小钱起步</a></p>
  <p>© 2026 ${esc(siteName)} · ${esc(siteDomain)} · 消除信息差，过有品质的生活</p>
  ${icp ? `<p><a href="https://beian.miit.gov.cn/" target="_blank" rel="nofollow noopener">${esc(icp)}</a></p>` : ""}
</footer>`;
  }

  // 连续重复的同名 <h3> 合并成一个（正文里出现过两次「来源」）
  function collapseDuplicateHeadings(html) {
    let out = html;
    let guard = 0;
    const re = /<h3>([^<]+)<\/h3>\s*<h3>\1<\/h3>/g;
    while (re.test(out) && guard++ < 20) out = out.replace(re, "<h3>$1</h3>");
    return out;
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

  function renderArticle(article, options = {}) {
    const preview = !!options.preview;
    const related = relatedFor(article);
    const series = seriesOf(article);
    const tags = (article.tags || []).map((tag) => `<span>${esc(tag)}</span>`).join("");
    const links = (article.links || [])
      .map(
        (link) =>
          `<a class="alink" href="${esc(link.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(
            link.name
          )}</span><span class="arr">前往 ›</span></a>`
      )
      .join("");
    const rel = related
      .map(
        (item) =>
          `<a class="news" href="/a/${esc(item.id)}.html"><div class="news__meta"><span class="news__cat">${esc(
            item.cat
          )}</span><span>${esc(item.date)}</span></div><h3 class="news__title">${esc(
            item.title
          )}</h3><p class="news__desc">${esc(item.excerpt)}</p></a>`
      )
      .join("");
    const seriesLink = series
      ? `<a class="serlink" style="color:${esc(series.color || "#12a594")}" href="/s/${esc(series.id)}.html">所属系列：${esc(series.name)} ›</a>`
      : "";
    const bodyHtml = collapseDuplicateHeadings(sanitize(article.bodyHtml || ""));
    const robots = preview ? "noindex,nofollow" : "index,follow";
    const votesLine = preview ? "" : `\n<script defer src="${votesJs}"></script>`;

    const ld = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.title,
      description: article.excerpt,
      datePublished: normDate(article.date),
      inLanguage: "zh-CN",
      author: { "@type": "Organization", name: "盛世普" },
      publisher: {
        "@type": "Organization",
        name: "盛世普",
        logo: { "@type": "ImageObject", url: SITE + icon512 },
      },
      mainEntityOfPage: `${SITE}/a/${article.id}.html`,
      image: `${SITE}/${article.cover}`,
      articleSection: article.cat,
    };

    return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(article.title)} | 盛世普</title>
<meta name="description" content="${esc(article.excerpt)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${SITE}/a/${esc(article.id)}.html">
<meta property="og:type" content="article">
<meta property="og:site_name" content="盛世普">
<meta property="og:title" content="${esc(article.title)}">
<meta property="og:description" content="${esc(article.excerpt)}">
<meta property="og:url" content="${SITE}/a/${esc(article.id)}.html">
<meta property="og:image" content="${SITE}/${esc(article.cover)}">
<meta property="article:section" content="${esc(article.cat)}">
<link rel="icon" href="${favicon}">
<link rel="stylesheet" href="${cssHref}">
<script defer src="/assets/js/share.js"></script>${votesLine}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<div class="app">
<main class="main">
  <div class="artpage" data-page-article="${esc(article.id)}">
    <a class="artpage__back" href="/">‹ 返回盛世普首页</a>
    <h1 class="arttitle">${esc(article.title)}</h1>
    <div class="artmeta">
      <span class="news__cat">${esc(article.cat)}</span>
      <span>${esc(normDate(article.date))}</span><span>·</span><span>${esc(article.read || "3 分钟")}</span>
    </div>
    ${tags ? `<div class="art__tags">${tags}</div>` : ""}
    ${seriesLink}
    <div class="abody">${bodyHtml}</div>
    <div class="vote" data-vote-id="${esc(article.id)}">
      <button class="vote__btn vote__up" type="button" data-vote="1" aria-pressed="false" aria-label="有帮助">👍 <span class="vote__n">0</span></button>
      <button class="vote__btn vote__down" type="button" data-vote="-1" aria-pressed="false" aria-label="没帮助">👎 <span class="vote__n">0</span></button>
      <span class="vote__views">0 次浏览</span>
    </div>
    <section class="section"><div class="share" data-share-root data-share-url="${SITE}/a/${esc(
      article.id
    )}.html" data-share-title="${esc(article.title)}" data-share-desc="${esc(
      article.excerpt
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
    ${series ? `<p class="artpage__series"><a href="/s/${esc(series.id)}.html">查看系列目录：${esc(series.name)} ›</a></p>` : ""}
  </div>
</main>
${footerNav(article.cat)}
<div class="toast" id="toast" role="status" aria-live="polite"></div>
</div>
</body>
</html>
`;
  }

  function list() {
    return articles
      .map((article) => ({ id: article.id, cat: article.cat, title: article.title }))
      .sort((a, b) => a.cat.localeCompare(b.cat) || a.id.localeCompare(b.id));
  }

  function byId(id) {
    const found = articles.find((article) => article.id === id);
    return found ? { ...found } : null;
  }

  return {
    siteDir,
    articles,
    srcOf,
    seriesList,
    categories,
    seriesOf,
    relatedFor,
    esc,
    footerNav,
    catalogHead,
    normDate,
    sanitize,
    renderArticle,
    list,
    byId,
    count: articles.length,
  };
}

export function createArticleHtml(siteDir) {
  const resolved = path.resolve(siteDir);
  if (!cache.has(resolved)) cache.set(resolved, build(resolved));
  return cache.get(resolved);
}
