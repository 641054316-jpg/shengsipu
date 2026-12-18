#!/usr/bin/env node
/**
 * 盛世普 · 静态页生成器（本地 SEO 增强版）
 * ------------------------------------------------------------------
 * 基线：GitHub 641054316-jpg/shengsipu@155c2f4 的 tools/build-pages.mjs
 * 相对上游新增（避免以后新增文章冲掉本地修复）：
 *  1) 「继续读」改为同系列上一篇/下一篇，并链到 /s/<系列>.html
 *  2) 生成可收录目录页 /c/<大类>.html、/s/<系列>.html
 *  3) 生成 about.html（网站定位与四大分类）
 *  4) sitemap 纳入目录页、关于页、/routes/*.html
 *  5) 生成 data/articles-index.js（无正文，供首页减负）
 *  6) 页脚加入目录与关于链接
 *  7) 正文写入页面前经过白名单清洗（脚本、事件属性、javascript: 链接不进入页面）
 *
 * 用法：
 *   node tools/build-pages.mjs
 *   SITE_DIR=/path/to/site node tools/build-pages.mjs
 * ------------------------------------------------------------------
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createArticleHtml } from "../api/article-html.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_DIR = process.env.SITE_DIR
  ? path.resolve(process.env.SITE_DIR)
  : fs.existsSync(path.join(ROOT, "site", "data"))
    ? path.join(ROOT, "site")
    : path.join(ROOT, "src-latest", "site");
const DATA = path.join(SITE_DIR, "data");
const OUT = path.join(SITE_DIR, "a");
const SITE = "https://shengsipu.com";
const studio = createArticleHtml(SITE_DIR);
const {
  articles,
  srcOf,
  seriesList,
  categories,
  seriesOf,
  esc,
  footerNav,
  catalogHead,
  normDate,
  renderArticle,
} = studio;
const N = articles.length;

const item = (a) =>
  `<a class="news" href="/a/${a.id}.html"><div class="news__meta"><span class="news__cat">${esc(a.cat)}</span><span>${esc(a.date)}</span></div><h3 class="news__title">${esc(a.title)}</h3><p class="news__desc">${esc(a.excerpt)}</p></a>`;

/* ---------- 栏目页阅读顺序与系列顺序 ---------- */
// 四大分类各自服务谁：用于关于页说明，避免写成「只帮赚小钱的人」
const CATEGORY_PURPOSE = {
  "赚小钱": "帮普通人用已有的能力和时间，多一份可落地的额外收入。",
  "省小钱": "帮日常消费的人，在同样的东西上少付钱。",
  "赚大钱": "帮开始打理长期财务的人，把钱放到能持续积累的地方。",
  "省大钱": "帮家庭守住已有积蓄，避免一次大的风险或健康损失把多年积累吃掉。",
};

// 每类的阅读顺序：只用已有文章，不新写内容
const READING_ORDER = {
  "赚小钱": [
    { id: "wzl-fraud", note: "先排除骗局：先交钱的都是骗局" },
    { id: "rijie-duanqigong", note: "看一篇有来源的经验：别人怎么找活、拿了多少" },
    { id: "rijie-pit", note: "接活前核对押金、扣证、阴阳价" },
  ],
  "省小钱": [
    { id: "yitao", note: "从最常见的淘宝返利开始" },
    { id: "price-protect", note: "买完降价可以退差价" },
  ],
  "赚大钱": [
    { id: "fin-compound", note: "先理解复利，再谈收益" },
    { id: "alloc-four", note: "把家里的钱分成四笔" },
  ],
  "省大钱": [
    { id: "ins-order", note: "保险先买对顺序，再谈买什么" },
    { id: "harm-label", note: "三秒看懂配料表" },
  ],
};

// 赚小钱栏目内的系列顺序：官方任务放最后（多换成水果红包，离钱更远）
const SERIES_ORDER = ["dayjob", "ai", "rider", "content", "money-app", "task"];

// 系列页的「先读这三篇」：只用已有文章，不新写内容。
// 这个阶段先给赚小钱系列加，其余三类沿用列表顺序（方案原文如此）。
const SERIES_FIRST_READ = {
  dayjob: ["rijie-duanqigong", "kuaima", "rijie-pit"],
  ai: ["ai-intro", "jushen-shuju-caiji", "baidu-zhongce"],
  rider: ["mt-zhongbao", "fengniao-zb", "sf-shansong"],
  content: ["writing-roadmap", "gzh-start", "xhs-writing"],
  "money-app": ["wzl-fraud", "wangzhuan-jianbie", "jsb-truth"],
  task: ["youhuo", "wenjuan", "baba-farm"],
};

function seriesFirstReadBlock(seriesId, list) {
  const ids = SERIES_FIRST_READ[seriesId];
  if (!ids) return "";
  const byId = new Map(list.map((a) => [a.id, a]));
  const rows = ids
    .map((id) => byId.get(id))
    .filter(Boolean)
    .map((a, i) => `<li><a href="/a/${a.id}.html">${esc(a.title)}</a></li>`)
    .join("");
  if (!rows) return "";
  return `  <section class="section"><div class="section__head"><h2 class="section__title"><span class="dot"></span>先读这三篇</h2></div><ol class="readorder">${rows}</ol></section>
`;
}

function sortedSeries(list, catId) {
  if (catId !== "earn-small") return list;
  const idx = (s) => {
    const i = SERIES_ORDER.indexOf(s.id);
    return i < 0 ? 99 : i;
  };
  return list.slice().sort((a, b) => idx(a) - idx(b));
}

function readingOrderBlock(cat, articles) {
  const plan = READING_ORDER[cat.name];
  if (!plan) return "";
  const byId = new Map(articles.map((a) => [a.id, a]));
  const rows = plan
    .map((p, i) => {
      const a = byId.get(p.id);
      if (!a) return "";
      return `<li><a href="/a/${a.id}.html">${esc(a.title)}</a>：${esc(p.note)}</li>`;
    })
    .filter(Boolean)
    .join("");
  if (!rows) return "";
  return `  <section class="section"><div class="section__head"><h2 class="section__title"><span class="dot"></span>先读这几篇</h2></div><ol class="readorder">${rows}</ol></section>
`;
}
/* ---------- 文章页 ---------- */
fs.mkdirSync(OUT, { recursive: true });
let written = 0;
for (const a of articles) {
  fs.writeFileSync(path.join(OUT, `${a.id}.html`), renderArticle(a), "utf8");
  written++;
}

/* ---------- 目录页 ---------- */
fs.mkdirSync(path.join(SITE_DIR, "c"), { recursive: true });
fs.mkdirSync(path.join(SITE_DIR, "s"), { recursive: true });
const extraUrls = [];

for (const c of categories) {
  const list = articles.filter((a) => a.cat === c.name);
  const sers = sortedSeries(
    seriesList.filter((s) => list.some((a) => seriesOf(a) && seriesOf(a).id === s.id)),
    c.id
  );
  const misc = list.filter((a) => !seriesOf(a));
  const url = `${SITE}/c/${c.id}.html`;
  let body = `<body><div class="app"><main class="main">
  <a class="artpage__back" href="/">‹ 返回盛世普首页</a>
  <div class="cathead" style="--cat-color:${esc(c.color)}"><div class="cathead__tag">${esc(c.tagline)}</div><h1 class="cathead__name">${esc(c.name)}</h1><p class="cathead__desc">${esc(c.desc)}</p></div>
`;
  body += readingOrderBlock(c, list);
  for (const s of sers) {
    const sa = list.filter((a) => seriesOf(a) && seriesOf(a).id === s.id);
    body += `  <section class="section"><div class="section__head"><h2 class="section__title"><span class="dot" style="background:${esc(s.color)}"></span>${esc(s.name)} · ${sa.length}</h2><a class="section__more" href="/s/${s.id}.html">系列页 ›</a></div><div class="news-list">${sa.map(item).join("")}</div></section>
`;
  }
  if (misc.length) {
    body += `  <section class="section"><div class="section__head"><h2 class="section__title"><span class="dot"></span>其他攻略 · ${misc.length}</h2></div><p class="section__note">下面这${misc.length > 1 ? "几篇" : "一篇"}单独成篇，暂不归入任何系列。</p><div class="news-list">${misc.map(item).join("")}</div></section>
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
${seriesFirstReadBlock(s.id, list)}  <section class="section"><div class="section__head"><h2 class="section__title"><span class="dot"></span>系列文章 · ${list.length}</h2></div><div class="news-list">${list.map(item).join("")}</div></section>
</main>
${footerNav(cat ? cat.name : "")}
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
  <h1 class="arttitle">关于盛世普</h1>
  <div class="abody">
  <p><strong>消除信息差，让每个人都能过上更有品质的生活。</strong></p>
  <p>盛世普（shengsipu.com）是移动端资讯与攻略门户，围绕个人与家庭的「钱与生活」，把散落各处的官方渠道、规则与避坑方法整理成一篇篇可执行的图文攻略。</p>
  <p>网站按「收入」和「支出」两条线组织内容，再按金额大小分成四类。每一类回答一个问题：怎么多挣一点、怎么少花一点、怎么让钱长期增值、怎么避免一次大损失。</p>
  <h3>四大分类</h3>
  <ul>${categories
    .map(
      (c) =>
        `<li><a href="/c/${c.id}.html">${esc(c.name)}</a>（${esc(c.tagline)}）：${esc(
          CATEGORY_PURPOSE[c.name] || c.desc || ""
        )}</li>`
    )
    .join("")}</ul>
  <p>当前站内原创攻略约 ${N} 篇（生成时统计）。</p>
  </div>
</main>
${footerNav()}
</div></body></html>
`;
  fs.writeFileSync(
    path.join(SITE_DIR, "about.html"),
    catalogHead("关于盛世普", "盛世普是什么：四大分类与更新方式。", url) + "\n" + body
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
