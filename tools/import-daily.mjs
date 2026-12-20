#!/usr/bin/env node
/**
 * 盛世普 · 每日四篇导入器
 * ------------------------------------------------------------------
 * 把桌面【盛世普】/<日期>/ 下的四篇 HTML 稿件，转成站内数据格式
 * site/data/articles-<YYYYMMDD>.js，并同步篇数到 index.html / llms.txt /
 * manifest.webmanifest。
 *
 * 用法：
 *   node tools/import-daily.mjs                 导入最新日期文件夹
 *   node tools/import-daily.mjs --date 2026-12-20
 *   node tools/import-daily.mjs --dry-run       只解析，不写文件
 *   node tools/import-daily.mjs --src ~/Desktop/盛世普
 *
 * 稿件约定（由桌面模板生成，四篇一致）：
 *   <日期>/0N-<分类>-<slug>.html
 *   结构：.lead / .card.concl / h2 / table / .step|.layer / .tip / .warn /
 *        .calc / .compare / .note / 参考来源里的 <a>
 *
 * 转换规则：
 *   .card.concl  → div.atip（保留「先看结论」标签）
 *   .step/.layer → div.steps > div.step > span.step__no + span.step__text
 *   .tip         → div.atip
 *   .warn        → div.awarn
 *   .calc        → div.aquote
 *   .compare     → ul > li
 *   table        → 原样保留（清洗器已放开 table/tr/th/td + colspan/rowspan）
 *   .share/.back/.topbar/.cover → 丢弃（站内自己渲染）
 * ------------------------------------------------------------------
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SITE = path.join(ROOT, "site");

const argv = process.argv.slice(2);
const argOf = (k) => {
  const i = argv.indexOf(k);
  return i >= 0 ? argv[i + 1] : null;
};
const DRY = argv.includes("--dry-run");
const SRC_ROOT = (argOf("--src") || path.join(os.homedir(), "Desktop", "盛世普")).replace(/^~/, os.homedir());

/* ---------- 分类 → 系列 / 封面 ---------- */
const CAT_MAP = {
  "赚小钱": { cat: "赚小钱", cover: "assets/img/cover-job.svg" },
  "省小钱": { cat: "省小钱", cover: "assets/img/cover-coupon.svg" },
  "赚大钱": { cat: "赚大钱", cover: "assets/img/cover-coin.svg" },
  "省大钱": { cat: "省大钱", cover: "assets/img/cover-shield.svg" },
};

// 稿件 tag 里的第二个词 → 系列 id
const SERIES_HINT = [
  [["内容变现", "内容创作", "写作"], "content"],
  [["官方任务", "任务中心"], "task"],
  [["AI", "众包", "标注"], "ai"],
  [["配送", "骑手", "跑腿"], "rider"],
  [["日结", "短期工", "兼职"], "dayjob"],
  [["网赚", "防骗", "辨别"], "money-app"],
  [["返利", "优惠", "比价", "购物"], "cashback"],
  [["红利", "股息"], "dividend"],
  [["理财知识", "理财", "基础", "常识"], "finance-basics"],
  [["资产配置", "配置", "组合"], "allocation"],
  [["投资自己", "自我增值", "技能", "成长"], "self-improvement"],
  // 医疗 / 医保 / 家庭共济都归保险配置；风险兜底是省大钱的定位，不是系列名
  [["保险", "社保", "医疗", "医保", "共济"], "insurance"],
  [["养生", "作息", "睡眠", "饮食"], "wellness"],
  [["健身", "锻炼", "运动"], "fitness"],
  [["有害", "食品", "添加剂", "厨房"], "harmful"],
];

// 实际系列 id（以 site/data/series.js 为准，这里做一次纠正）
const VALID_SERIES = new Map();

function loadSeriesIds() {
  const f = path.join(SITE, "data", "series.js");
  if (!fs.existsSync(f)) return;
  const src = fs.readFileSync(f, "utf8");
  for (const m of src.matchAll(/id:\s*"([^"]+)"/g)) VALID_SERIES.set(m[1], true);
}

function pickSeries(hintText, cat) {
  for (const [keys, id] of SERIES_HINT) {
    if (keys.some((k) => hintText.includes(k))) {
      // self-improvement 实际 id 是 self-invest
      const real = id === "self-improvement" ? "self-invest" : id;
      if (VALID_SERIES.size === 0 || VALID_SERIES.has(real)) return real;
    }
  }
  // 兜底：按分类给一个通用系列
  const fallback = {
    "赚小钱": "content",
    "省小钱": "cashback",
    "赚大钱": "finance-basics",
    "省大钱": "harmful",
  };
  return fallback[cat] || "content";
}

/* ---------- 工具 ---------- */
const stripTags = (s) =>
  String(s || "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

const esc = (s) =>
  String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// 去掉内联 style（站内样式统一），保留标签结构
const dropStyle = (s) => String(s || "").replace(/\s+style="[^"]*"/gi, "");

/** 取某个 class 的 div 块（按标签深度配对） */
function sliceBlock(html, cls) {
  const open = new RegExp(`<div class="${cls.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`, "i");
  const m = open.exec(html);
  if (!m) return null;
  let i = m.index + m[0].length;
  let depth = 1;
  const re = /<div\b[^>]*>|<\/div>/gi;
  re.lastIndex = i;
  let t;
  while ((t = re.exec(html))) {
    if (t[0].charAt(1) === "/") depth--;
    else depth++;
    if (depth === 0) return { inner: html.slice(i, t.index), start: m.index, end: re.lastIndex };
  }
  return null;
}

/** 拉出所有指定 class 的顶层块 */
function allBlocks(html, cls) {
  const out = [];
  let rest = html;
  for (;;) {
    const b = sliceBlock(rest, cls);
    if (!b) break;
    out.push(b.inner);
    rest = rest.slice(b.end);
  }
  return out;
}

// 提示框 / 金句框是块级容器，里面不能再套 <p>，否则行距会双倍
const unwrapP = (s) => String(s || "").replace(/<p>([\s\S]*?)<\/p>/gi, "$1").trim();

/* ---------- 单篇解析 ---------- */
function parseArticle(file, dateYMD, index) {
  const raw = fs.readFileSync(file, "utf8");
  const base = path.basename(file);

  // 文件名：0N-分类-slug
  const fn = base.replace(/\.html?$/i, "");
  const parts = fn.split("-");
  const catRaw = parts[1] || "";
  const meta = CAT_MAP[catRaw];
  if (!meta) throw new Error(`${base}: 分类「${catRaw}」不在四大分类里`);

  // 正文区
  const wrap = /<div class="wrap">([\s\S]*)<\/div>\s*<\/body>/i.exec(raw);
  let body = wrap ? wrap[1] : raw;

  // 标题 / lead / tag —— 必须在删除 .meta 之前取，tag 就嵌在 .meta 里
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(body);
  const title = stripTags(h1 ? h1[1] : fn);
  const leadM = /<p class="lead">([\s\S]*?)<\/p>/i.exec(body);
  const lead = stripTags(leadM ? leadM[1] : "");
  const tagM = /<span class="tag">([\s\S]*?)<\/span>/i.exec(body);
  const tagText = stripTags(tagM ? tagM[1] : "");

  // 丢弃站内会自己渲染的部分（h1 用页面标题，meta 用分类/日期栏）
  // 注意：.share（结尾的「收藏/转发」引导）不丢，它要保留进正文。
  for (const c of ["topbar", "back"]) {
    let b;
    while ((b = sliceBlock(body, c))) body = body.slice(0, b.start) + body.slice(b.end);
  }
  // .back 是 <a> 不是 <div>，上面的 sliceBlock 抓不到，单独处理；
  // 它的 href 指向桌面文件夹的 index.html，放进站内就是死链。
  body = body.replace(/<a[^>]*class="back"[^>]*>[\s\S]*?<\/a>/gi, "");
  body = body.replace(/<img class="cover"[^>]*>/gi, "");
  body = body.replace(/<div class="meta">[\s\S]*?<\/div>/gi, "");
  body = body.replace(/<h1[^>]*>[\s\S]*?<\/h1>/gi, "");
  // tag 形如「赚小钱 · 内容变现」
  const seriesHint = tagText.split("·").slice(1).join(" ").trim();

  // 来源链接：必须先从原文提取，再删「参考来源」区块，否则链接会一并丢失。
  // 稿件「参考来源」里给了几条就带几条，保持原顺序与原文案——包括指向站内
  // 自家文章的链接（那是稿件作者列的参考，如实带上，不做筛选）。
  const links = [];
  for (const m of body.matchAll(/<a[^>]+href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const name = stripTags(m[2]).replace(/\s*→\s*$/, "").trim();
    if (!name) continue;
    if (links.some((l) => l.url === m[1])) continue;
    links.push({ name: name.slice(0, 120), url: m[1] });
  }

  // 「📎 参考来源（点击可打开）」区块整块从正文移除：
  // 它是一张无 class 的 div，正文转换会丢掉 href 变成不可点的纯文字；
  // 来源改由文章的 links 字段统一渲染，位置在正文末尾。
  body = body.replace(/<div[^>]*>\s*<b[^>]*>[^<]*参考来源[\s\S]*?<\/div>/i, "");

  // 逐块转换
  const out = [];
  // 先按顶层顺序扫描所有块
  const tokens = [];
  const tagRe = /<div class="([^"]+)"[^>]*>/g;
  let m;
  while ((m = tagRe.exec(body))) {
    const cls = m[1].trim();
    tokens.push({ cls, at: m.index });
  }

  // 简单顺序渲染：从 body 里按出现顺序处理已知块，其余的原样转换
  let cursor = 0;
  const pushText = (chunk) => {
    let t = chunk;
    // 去 style
    t = dropStyle(t);
    // 标题
    t = t.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, x) => `<h2>${stripTags(x)}</h2>`);
    t = t.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, x) => `<h3>${stripTags(x)}</h3>`);
    // 段落 / 列表 / 表格保留结构
    t = t.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, (_, x) => `<p>${x.trim()}</p>`);
    // th/td 要保留 colspan / rowspan（合并单元格），只收 1-20 的整数
    t = t.replace(/<(th|td)\b[^>]*>/gi, (tag, name) => {
      const cs = /colspan\s*=\s*"(\d+)"/i.exec(tag);
      const rs = /rowspan\s*=\s*"(\d+)"/i.exec(tag);
      let keep = "";
      if (cs && +cs[1] > 1 && +cs[1] <= 20) keep += ` colspan="${+cs[1]}"`;
      if (rs && +rs[1] > 1 && +rs[1] <= 20) keep += ` rowspan="${+rs[1]}"`;
      return `<${name}${keep}>`;
    });
    t = t.replace(/<(table|thead|tbody|tr|ul|ol|li|strong|em|b|i|br)\b[^>]*>/gi, "<$1>");
    t = t.replace(/<\/(table|thead|tbody|tr|th|td|ul|ol|li|strong|em|b|i|p|h2|h3)>/gi, "</$1>");
    // 链接：只留文字（来源统一放 links 字段）
    t = t.replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, "$1");
    // 去掉空标签与非正文遗留
    t = t.replace(/<(\w+)>\s*<\/\1>/g, "");
    return t;
  };

  // 按块顺序处理
  const order = [];
  {
    // 收集所有「已知块」的位置
    const known = ["card concl", "step", "layer", "tip", "warn", "calc", "compare", "share"];
    let rest = body;
    let offset = 0;
    for (;;) {
      let best = null;
      for (const k of known) {
        const b = sliceBlock(rest, k);
        if (b && (!best || b.start < best.start)) best = { ...b, cls: k };
      }
      if (!best) break;
      order.push({ cls: best.cls, inner: best.inner, at: offset + best.start });
      rest = rest.slice(best.end);
      offset += best.end;
    }
    // 纯文本/标题/表格片段：在已知块之间
    // 为简化，直接按位置排序后，把未覆盖区域作为文本处理
  }

  // 构造：交替输出「文本段」与「块」
  const pieces = [];
  let pos = 0;
  for (const o of order) {
    if (o.at > pos) pieces.push({ type: "text", html: body.slice(pos, o.at) });
    pieces.push({ type: "block", cls: o.cls, inner: o.inner });
    // 计算该块结束位置：重新定位
    pos = o.at;
    // 找该块在 body 中的真实结束
    const tail = body.slice(pos);
    const b = sliceBlock(tail, o.cls);
    pos += b ? b.end : 0;
  }
  if (pos < body.length) pieces.push({ type: "text", html: body.slice(pos) });

  for (const p of pieces) {
    if (p.type === "text") {
      const t = pushText(p.html).trim();
      if (t && stripTags(t).length > 0) out.push(t);
      continue;
    }
    switch (p.cls) {
      case "card concl": {
        const lbl = /<div class="lbl">([\s\S]*?)<\/div>/i.exec(p.inner);
        const bodyHtml = dropStyle(p.inner.replace(/<div class="lbl">[\s\S]*?<\/div>/i, ""));
        const inner = unwrapP(pushText(bodyHtml));
        out.push(`<div class="atip">${lbl ? `<strong>${stripTags(lbl[1])}</strong> ` : ""}${inner}</div>`);
        break;
      }
      case "step":
      case "layer": {
        const n = /<div class="n">([\s\S]*?)<\/div>/i.exec(p.inner);
        const t = /<div class="t">([\s\S]*?)<\/div>\s*$/i.exec(p.inner) || /<div class="t">([\s\S]*)/i.exec(p.inner);
        const label = t ? /<b>([\s\S]*?)<\/b>/i.exec(t[1]) : null;
        const restText = t ? stripTags(t[1].replace(/<b>[\s\S]*?<\/b>/i, "")) : stripTags(p.inner);
        const name = label ? stripTags(label[1]) : "";
        const text = [name, restText].filter(Boolean).join("：");
        out.push(`<div class="steps"><div class="step"><span class="step__no">${stripTags(n ? n[1] : "1")}</span><span class="step__text">${esc(text)}</span></div></div>`);
        break;
      }
      case "tip":
        out.push(`<div class="atip">${unwrapP(pushText(p.inner))}</div>`);
        break;
      case "warn":
        out.push(`<div class="awarn">${unwrapP(pushText(p.inner))}</div>`);
        break;
      case "calc":
        out.push(`<div class="aquote">${unwrapP(pushText(p.inner))}</div>`);
        break;
      // 结尾的「收藏 / 转发」引导：稿件里是 .share（标题 + 一段话 + 按钮文案），
      // 站内用金底引文块承载，三段文字原样保留。
      case "share": {
        const bTxt = /<b>([\s\S]*?)<\/b>/i.exec(p.inner);
        const pTxt = /<p>([\s\S]*?)<\/p>/i.exec(p.inner);
        const btnTxt = /<span class="btn">([\s\S]*?)<\/span>/i.exec(p.inner);
        const parts = [];
        if (bTxt) parts.push(`<strong>${stripTags(bTxt[1])}</strong>`);
        if (pTxt) parts.push(stripTags(pTxt[1]));
        if (btnTxt) parts.push(stripTags(btnTxt[1]));
        if (parts.length) out.push(`<div class="aquote">${parts.join("<br>")}</div>`);
        break;
      }
      case "compare": {
        const items = [...p.inner.matchAll(/<div>([\s\S]*?)<\/div>/gi)].map((x) => pushText(x[1]).trim()).filter(Boolean);
        if (items.length) out.push(`<ul>${items.map((x) => `<li>${x}</li>`).join("")}</ul>`);
        break;
      }
      default:
        break;
    }
  }

  // 合并相邻的 steps（连续 step 合成一个 .steps 容器）
  let bodyHtml = out.join("\n");
  bodyHtml = bodyHtml.replace(/<\/div>\s*<div class="steps">/g, "");
  bodyHtml = bodyHtml.replace(/(<div class="step">[\s\S]*?<\/div><\/div>)(?=\s*<div class="step">)/g, "$1");

  // 清理：空段落、多余空白
  bodyHtml = bodyHtml
    .replace(/<p>\s*<\/p>/g, "")
    .replace(/<p>\s*(&nbsp;)?\s*<\/p>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  // 摘要：取 lead，截断到 120 字
  const excerpt = lead.length > 120 ? lead.slice(0, 118) + "…" : lead;

  return {
    id: `d${dateYMD}-${index}`,
    cat: meta.cat,
    series: pickSeries(`${tagText} ${title}`, meta.cat),
    cover: meta.cover,
    date: dateYMD.slice(4, 6) + "-" + dateYMD.slice(6, 8),
    read: "4 分钟",
    tags: tagText ? tagText.split("·").map((s) => s.trim()).filter(Boolean).slice(1) : [],
    title,
    excerpt,
    links,
    bodyHtml,
  };
}

/* ---------- 主流程 ---------- */
function main() {
  loadSeriesIds();

  if (!fs.existsSync(SRC_ROOT)) {
    console.error(`❌ 找不到素材根目录：${SRC_ROOT}`);
    process.exit(1);
  }

  const dirs = fs
    .readdirSync(SRC_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^\d{4}-\d{2}-\d{2}$/.test(d.name))
    .map((d) => d.name)
    .sort();

  if (!dirs.length) {
    console.error(`❌ ${SRC_ROOT} 下没有 YYYY-MM-DD 形式的日期文件夹`);
    process.exit(1);
  }

  const want = argOf("--date");
  const dateDir = want || dirs[dirs.length - 1];
  if (!dirs.includes(dateDir)) {
    console.error(`❌ 找不到日期文件夹：${dateDir}\n   现有：${dirs.join(", ")}`);
    process.exit(1);
  }

  const dir = path.join(SRC_ROOT, dateDir);
  const files = fs
    .readdirSync(dir)
    .filter((f) => /^0\d-.+\.html?$/i.test(f))
    .sort()
    .map((f) => path.join(dir, f));

  if (files.length !== 4) {
    console.warn(`⚠️  ${dateDir} 下有 ${files.length} 篇稿件（预期 4 篇）`);
  }

  const dateYMD = dateDir.replace(/-/g, "");
  const articles = [];
  files.forEach((f, i) => {
    try {
      articles.push(parseArticle(f, dateYMD, i + 1));
      console.log(`  ✓ ${path.basename(f)} → ${articles[i].cat} / ${articles[i].series}`);
    } catch (e) {
      console.error(`  ✗ ${path.basename(f)}: ${e.message}`);
    }
  });

  if (!articles.length) {
    console.error("❌ 没有解析出任何文章");
    process.exit(1);
  }

  // 生成数据文件
  const varName = `ARTICLES_${dateYMD}`;
  const out = `/**
 * 盛世普 · ${dateDir} 每日四篇（由 tools/import-daily.mjs 生成）
 * ------------------------------------------------------------------
 * 来源：桌面【盛世普】/${dateDir}/ 下的 0N-*.html 稿件。
 * 重新导入会覆盖本文件；不要手改，改稿件后重跑导入器。
 * ------------------------------------------------------------------
 */
window.${varName} = {
  updatedAt: "${dateDir}",
  articles: ${JSON.stringify(articles, null, 2)}
};
`;
  const dest = path.join(SITE, "data", `articles-${dateYMD}.js`);

  if (DRY) {
    console.log(`\n[dry-run] 将写入 ${path.relative(ROOT, dest)}（${articles.length} 篇）`);
    articles.forEach((a) => {
      console.log(`  ${a.id}  ${a.cat}/${a.series}  ${a.title.slice(0, 40)}`);
      console.log(`    正文 ${stripTags(a.bodyHtml).length} 字，来源 ${a.links.length} 条`);
    });
    return;
  }

  fs.writeFileSync(dest, out, "utf8");
  console.log(`\n✅ 已写入 ${path.relative(ROOT, dest)}（${articles.length} 篇）`);

  // 同步篇数
  syncCounts();
}

/** 把站点总篇数同步到 index.html / llms.txt / manifest.webmanifest */
function syncCounts() {
  const dataDir = path.join(SITE, "data");
  const files = fs.readdirSync(dataDir).filter((f) => /^articles(?!-index).*\.js$/.test(f));
  const seen = new Set();
  let total = 0;
  for (const f of files) {
    const src = fs.readFileSync(path.join(dataDir, f), "utf8");
    // 两种写法都要认：手写数据用 id: "x"，导入生成的是 JSON 风格的 "id": "x"
    for (const m of src.matchAll(/(?:^|[{,\s])id:\s*"([^"]+)"|"id":\s*"([^"]+)"/gm)) {
      const id = m[1] || m[2];
      if (id && !seen.has(id)) {
        seen.add(id);
        total++;
      }
    }
  }

  let changed = 0;
  const patch = (rel, re, to) => {
    const p = path.join(SITE, rel);
    if (!fs.existsSync(p)) return;
    const s = fs.readFileSync(p, "utf8");
    const n = s.replace(re, to);
    if (n !== s) {
      fs.writeFileSync(p, n, "utf8");
      changed++;
      console.log(`  ↻ ${rel} 篇数 → ${total}`);
    }
  };

  patch("index.html", /\d+ 篇原创图文攻略/g, `${total} 篇原创图文攻略`);
  patch("manifest.webmanifest", /\d+ 篇原创攻略/g, `${total} 篇原创攻略`);
  patch("llms.txt", /文章（\d+ 篇，其中 \d+ 篇归入/g, `文章（${total} 篇，其中 ${total - 1} 篇归入`);

  console.log(`  站点总篇数：${total}（同步 ${changed} 个文件）`);
}

main();