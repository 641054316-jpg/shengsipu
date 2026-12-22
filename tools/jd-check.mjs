#!/usr/bin/env node
/**
 * 京东联盟接入诊断（可用版）
 * ------------------------------------------------------------------
 * 用法：
 *   node tools/jd-check.mjs                          体检：凭据 + 签名 + 接口权限矩阵
 *   node tools/jd-check.mjs list [channelId] [eliteId]  列出当前可推广的商品
 *   node tools/jd-check.mjs promote <materialUrl|itemId> 用现有联盟商品ID出推广链接
 *   node tools/jd-check.mjs sku <SKU>                说明普通 SKU 为何不能转链
 *   node tools/jd-check.mjs scene                      测 sceneId 1 / 2 各自权限
 *
 * 凭据从 ~/.shengsipu/jd.env 读取。
 * ------------------------------------------------------------------
 * 实测结论（2026-12-21，已对照官方文档 jd.union.open.promotion.common.get）：
 *   · 签名算法：MD5(secret + 排序后的 key+value + secret)，大写；endpoint 必须是
 *     https://api.jd.com/routerjson，请求体 multipart/form-data。
 *   · jd.union.open.promotion.common.get：可用。materialId 必须是「联盟商品ID」
 *     （形如 xxxxx_yyyyy 的不透明令牌），传京东 SKU 会报 2001707。
 *   · 官方文档明确：只有「单品转链且 sceneId=2」才支持入参京东主站商品ID / 商品
 *     链接；sceneId=1 只收联盟商品ID、联盟商品链接。而 sceneId=2 需要单独申请权限，
 *     未申请时传 SKU 报 2001706。→ 这就是「用 SKU 转链」卡住的真正原因。
 *   · pid 参数「不能传入接口调用者自己的 pid」，所以拿自己 unionId 开头的 pid 会报
 *     2001215；pid 只用于子推客身份，不是给自己填的。
 *   · siteId 是必填的「网站 ID / APP ID / 流量媒体 ID」，且文档要求：投放链接的网址
 *     必须与该 siteId 备案的网址一致，否则订单会被判「无效-来源与备案网址不符」。
 *     站点要嵌入推广链接，必须先确认推广位绑定的备案网址就是盛世普的域名。
 *   · subUnionId / ext1 均需向 cps@jd.com 申请权限；未开通时接口可能返回 200，但
 *     订单行里取不到该字段。
 *   · jd.union.open.goods.material.query：可用，但 goodsReq 里 channelId 与
 *     eliteId 必须同时给，否则报 2003401「入参频道ID不可为空」；skuIds / keyword
 *     过滤条件会被忽略（返回条数不变），只能取「频道推荐」而不能查指定 SKU。
 *   · 频道返回的 itemId / materialUrl 是每次调用都变的临时令牌，不可缓存。
 *   · jd.union.open.goods.query：403 无访问权限 —— SKU → 联盟商品ID 的唯一官方
 *     接口，未开通前无法用程序转换。
 * ------------------------------------------------------------------
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";

const ENV_PATH = path.join(os.homedir(), ".shengsipu", "jd.env");
const ENDPOINT = "https://api.jd.com/routerjson";

function loadEnv() {
  const out = {};
  if (!fs.existsSync(ENV_PATH)) return out;
  for (const line of fs.readFileSync(ENV_PATH, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i < 0) continue;
    out[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return out;
}

const md5u = (s) => crypto.createHash("md5").update(s, "utf8").digest("hex").toUpperCase();

// 京东要求北京时间，格式 yyyy-MM-dd HH:mm:ss
const bjTime = () =>
  new Date(Date.now() + 8 * 3600 * 1000).toISOString().replace("T", " ").slice(0, 19);

// 官方签名：MD5(secret + 按参数名排序的 key+value 拼接 + secret)，大写
function sign(params, secret) {
  const plain = Object.keys(params).sort().map((k) => k + params[k]).join("");
  return md5u(secret + plain + secret);
}

const env = loadEnv();
const KEY = env.JD_UNION_APP_KEY || "";
const SECRET = env.JD_UNION_APP_SECRET || "";
const SITE = String(env.JD_UNION_SITE_ID || "");
const POS = String(env.JD_UNION_POSITION_ID || "");

async function call(method, biz) {
  const params = {
    method,
    v: "1.0",
    format: "json",
    sign_method: "md5",
    app_key: KEY,
    timestamp: bjTime(),
    "360buy_param_json": JSON.stringify(biz || {}),
  };
  params.sign = sign(params, SECRET);

  const form = new FormData();
  for (const [k, v] of Object.entries(params)) form.append(k, v);

  const res = await fetch(ENDPOINT, { method: "POST", body: form });
  const text = await res.text();

  try {
    const j = JSON.parse(text);
    const k = Object.keys(j).find((x) => x.endsWith("_responce"));
    if (!k) return { outer: "?", code: "?", msg: text.slice(0, 90), data: null };
    const outer = String(j[k].code ?? "?");
    let r = j[k].getResult ?? j[k].queryResult ?? j[k].result ?? null;
    if (typeof r === "string") {
      try { r = JSON.parse(r); } catch { /* 保持字符串 */ }
    }
    if (r && typeof r === "object") {
      return {
        outer,
        code: String(r.code ?? "?"),
        msg: String(r.message ?? r.zh_desc ?? "").slice(0, 120),
        data: r.data ?? null,
      };
    }
    return { outer, code: "0", msg: String(r ?? "success").slice(0, 90), data: null };
  } catch {
    return { outer: "parse", code: "?", msg: text.slice(0, 90), data: null };
  }
}

function judge(r) {
  if (r.code === "403") return "✗ 应用未授权此接口";
  if (r.code === "0" || r.code === "200") return "✓ 可用";
  if (r.code === "2001707") return "△ 已授权，materialId 不是联盟商品ID";
  if (r.code === "2003401") return "△ 已授权，缺 channelId / eliteId";
  if (r.code === "441") return "△ 已授权，商品格式不匹配";
  return "? code=" + r.code;
}

const MODE = process.argv[2] || "check";

/* ---------- 凭据体检 ---------- */
console.log("=== 凭据 ===");
const fields = [
  ["JD_UNION_APP_KEY", KEY],
  ["JD_UNION_APP_SECRET", SECRET],
  ["JD_UNION_SITE_ID", SITE],
  ["JD_UNION_POSITION_ID", POS],
];
let missing = 0;
for (const [k, v] of fields) {
  if (!v) missing++;
  console.log(`  ${k.padEnd(22)} ${v ? "已填 (" + v.length + " 字符)" : "空 ← 缺失"}`);
}
if (missing) {
  console.log(`\n❌ 有 ${missing} 项凭据缺失，无法继续。`);
  process.exit(1);
}

/* ---------- list：列出可推广商品 ---------- */
if (MODE === "list") {
  const channelId = Number(process.argv[3] || 1);
  const eliteId = Number(process.argv[4] || 1);
  console.log(`\n=== 频道商品 channelId=${channelId} eliteId=${eliteId} ===`);
  const r = await call("jd.union.open.goods.material.query", {
    goodsReq: { channelId, eliteId, pageIndex: 1, pageSize: 20 },
  });
  console.log(`  业务 code=${r.code} ${r.msg}`);
  const list = Array.isArray(r.data) ? r.data : [];
  list.forEach((it, i) => {
    console.log(
      `  ${String(i + 1).padStart(2)}. ¥${String(it.priceInfo?.price ?? "-").padEnd(8)} ` +
        `${String(it.skuName || "").slice(0, 30)}`
    );
    console.log(`      materialUrl: ${it.materialUrl}`);
  });
  if (!list.length) console.log("  (无商品)");
  process.exit(0);
}

/* ---------- promote：出推广链接 ---------- */
if (MODE === "promote") {
  const materialId = process.argv[3];
  if (!materialId) {
    console.log("\n用法: node tools/jd-check.mjs promote <materialUrl|itemId>");
    process.exit(1);
  }
  console.log(`\n=== 转链 materialId=${materialId.slice(0, 70)} ===`);
  const r = await call("jd.union.open.promotion.common.get", {
    promotionCodeReq: { materialId, siteId: SITE, positionId: POS, sceneId: 1 },
  });
  console.log(`  业务 code=${r.code} ${r.msg}`);
  if (r.code === "200") {
    console.log(`  推广链接:\n    ${r.data?.shortURL || r.data?.clickURL || "(空)"}`);
    if (r.data?.clickURL && r.data?.shortURL) {
      console.log(`  clickURL: ${r.data.clickURL}`);
    }
  }
  process.exit(0);
}

/* ---------- sku：解释为何普通 SKU 不能转链 ---------- */
if (MODE === "sku") {
  const sku = String(process.argv[3] || "10234840408450").replace(/\D/g, "");
  console.log(`\n=== 尝试用普通 SKU ${sku} 转链 ===`);
  const r = await call("jd.union.open.promotion.common.get", {
    promotionCodeReq: {
      materialId: sku,
      siteId: SITE,
      positionId: POS,
      sceneId: 1,
    },
  });
  console.log(`  业务 code=${r.code}`);
  console.log(`  平台说明: ${r.msg}`);
  console.log(`\n  → 结论: ${judge(r)}`);
  console.log("  → 两条可行路线（都需要在联盟后台开通权限）：");
  console.log("     1) 申请 sceneId=2：文档明确「单品转链 sceneId=2 支持京东主站商品ID/链接」，");
  console.log("        开通后可直接用 SKU 转链，无需先换联盟商品ID。");
  console.log("     2) 申请 goods.query：把 SKU 换成联盟商品ID，再走 sceneId=1。");
  process.exit(0);
}

/* ---------- scene：核对 sceneId 1 / 2 的权限 ---------- */
if (MODE === "scene") {
  const q = await call("jd.union.open.goods.material.query", {
    goodsReq: { channelId: 1, eliteId: 1, pageSize: 1 },
  });
  const goodId = q.data?.[0]?.materialUrl;
  const sku = String(process.argv[3] || "10234840408450").replace(/\D/g, "");
  const skuId = `https://item.jd.com/${sku}.html`;

  console.log("\n=== sceneId 权限核对 ===");
  console.log(`  合法联盟商品ID(取自频道): ${goodId ? "有" : "无"}`);
  for (const scene of [1, 2]) {
    const a = goodId
      ? await call("jd.union.open.promotion.common.get", {
          promotionCodeReq: { materialId: goodId, siteId: SITE, positionId: POS, sceneId: scene },
        })
      : { code: "-", msg: "跳过" };
    const b = await call("jd.union.open.promotion.common.get", {
      promotionCodeReq: { materialId: skuId, siteId: SITE, positionId: POS, sceneId: scene },
    });
    console.log(
      `  sceneId=${scene}  联盟商品ID: ${String(a.code).padEnd(8)} ${a.code === "200" ? "✓" : "✗"}   ` +
        `京东SKU: ${String(b.code).padEnd(8)} ${b.code === "200" ? "✓" : "✗"}`
    );
  }
  console.log("\n  判读：联盟商品ID 能出链而 SKU 不能 → sceneId=1 只收联盟商品ID（符合文档）");
  console.log("        sceneId=2 全部报 2001706 → sceneId=2 权限未开通，需申请后 SKU 才能直转");
  process.exit(0);
}

/* ---------- check：权限矩阵 ---------- */
console.log("\n=== 接口状态 ===");
const checks = [
  ["签名（类目接口）", "jd.union.open.category.goods.get",
    { req: { parentId: 0, grade: 0 } }],
  ["转链 common.get（无入参）", "jd.union.open.promotion.common.get",
    { promotionCodeReq: { materialId: "", siteId: SITE, positionId: POS, sceneId: 1 } }],
  ["频道商品 material.query", "jd.union.open.goods.material.query",
    { goodsReq: { channelId: 1, eliteId: 1, pageIndex: 1, pageSize: 1 } }],
  ["商品查询 goods.query", "jd.union.open.goods.query",
    { goodsReqDTO: { keyword: "耳机", pageSize: 1 } }],
];

let signatureOk = false;
for (const [label, method, biz] of checks) {
  const r = await call(method, biz);
  if (label.includes("签名") && (r.code === "0" || r.code === "200")) signatureOk = true;
  console.log(`  ${label.padEnd(24)} 业务=${String(r.code).padEnd(9)} ${judge(r)}`);
  if (r.msg && r.code !== "0" && r.code !== "200") console.log(`      ${r.msg.slice(0, 90)}`);
}

console.log("\n=== 结论 ===");
console.log(`  签名算法: ${signatureOk ? "✓ 正确（凭据有效）" : "✗ 有问题"}`);
console.log(`  推广位  : siteId=${SITE} positionId=${POS}`);
console.log("  能做的  : 频道推荐商品 → 转链出推广链接（带自己的 siteId/positionId）");
console.log("  不能做的: 普通 SKU → 联盟商品ID（goods.query 未授权，403）");