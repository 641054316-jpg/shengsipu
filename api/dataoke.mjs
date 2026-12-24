/**
 * 盛世普 · 大淘客开放平台（第三方 CPS 聚合）
 * ------------------------------------------------------------------
 * 为什么走这条路：
 *   淘宝官方 taobao.tbk.item.convert（普通商品链接 → 带自己 pid 的联盟链接）
 *   一直返回 code=11 无权限——即使后台的 16516 / 27939 权限包显示「已获得」。
 *   GitHub 上 2025 年仍在维护的同类项目（52ltx/tingtao）用的就是大淘客 API，
 *   不是官方接口；大淘客这两个接口都是「免费接入」。
 *
 * 契约来源（两个独立实现互相印证，不是猜的）：
 *   网关 / 签名 / 字段：bububa/dataoke-go（2025-02，core/client.go、requests/*.go）
 *   端点与版本号：52ltx/tingtao services/link_convert/dataoke_converter.py（2025-05）
 *                官方文档页 www.dataoke.com/kfpt/api-d.html?id=7 / id=33
 *
 * 用到的两个接口：
 *   tb-service/parse-content     淘系万能解析转链（v1.0.0）
 *     入参 content：含淘口令或链接的整段文本 → 解出 goodsId / 标题 / 主图 / 券
 *   tb-service/get-privilege-link 高效转链（v1.3.1）
 *     入参 goodsId（+ 可选 pid）→ 出 couponClickUrl / tpwd / shortUrl / 券后价
 *
 * 签名（两个 SDK 一致）：
 *   参数名升序拼成 k=v&k=v…，末尾接 "&key=<appSecret>"，MD5 后转大写，参数名 sign
 *
 * 环境变量：
 *   DATAOKE_APP_KEY      大淘客开放平台 appKey
 *   DATAOKE_APP_SECRET   大淘客开放平台 appSecret
 *   DATAOKE_PID          可选。已在大淘客绑定的淘宝联盟 pid；不填则用账号默认 pid
 *
 * 未配置凭据时本模块全部接口返回「未配置」，调用方会退回原有提示，不影响线上。
 * ------------------------------------------------------------------
 */
import crypto from "node:crypto";

const GATEWAY = "https://openapi.dataoke.com/api/";
const TIMEOUT_MS = 15000;

const env = process.env;
const KEY = (env.DATAOKE_APP_KEY || "").trim();
const SECRET = (env.DATAOKE_APP_SECRET || "").trim();
const PID = (env.DATAOKE_PID || "").trim();

export const dataokeConfigured = () => Boolean(KEY && SECRET);

const md5u = (s) => crypto.createHash("md5").update(s, "utf8").digest("hex").toUpperCase();

/**
 * 官方 SDK（gitee dtk-developer、bububa/dataoke-go）的签名：
 *   参数名升序拼 k=v&…，末尾接 key=<appSecret>，MD5 后转大写，参数名 sign
 */
export function signParams(params, secret) {
  const plain =
    Object.keys(params)
      .sort()
      .map((k) => `${k}=${params[k]}`)
      .join("&") + "&key=" + secret;
  return md5u(plain);
}

// 老版网关签名（52ltx/tingtao 那套）：只签 appKey/timer/nonce，参数名 signRan。
// 两套写法在公开项目里都出现过，官方文档页没写公共参数名，所以留开关：
// 拿到凭据后若一种报验签失败，换 DATAOKE_SIGN_MODE 再试，不必改代码。
function signLegacy(appKey, timer, nonce, secret) {
  return md5u(`appKey=${appKey}&timer=${timer}&nonce=${nonce}&key=${secret}`);
}

const SIGN_MODE = (env.DATAOKE_SIGN_MODE || "sdk").trim().toLowerCase();

function buildParams(biz, version) {
  if (SIGN_MODE === "legacy") {
    const timer = String(Date.now());
    const nonce = String(Math.floor(Math.random() * 900000) + 100000);
    return {
      ...biz,
      appKey: KEY,
      appSecret: SECRET,
      version,
      timer,
      nonce,
      signRan: signLegacy(KEY, timer, nonce, SECRET),
    };
  }
  const params = { ...biz, appKey: KEY, version };
  params.sign = signParams(params, SECRET);
  return params;
}

async function call(path, biz, version) {
  if (!dataokeConfigured()) {
    return { ok: false, code: "unconfigured", message: "未配置" };
  }

  const params = buildParams(biz, version);

  let res;
  try {
    res = await fetch(GATEWAY + path + "?" + new URLSearchParams(params).toString(), {
      headers: { "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)", accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    console.error(`[dtk] ${path} 请求失败：${e.message}`);
    return { code: "network", message: e.message };
  }

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    // 鉴权失败时网关直接回非 200 的纯文本（实测 439 {"message":"appkey不存在.."}）
    console.error(`[dtk] ${path} 返回不是 JSON（HTTP ${res.status}）：`, text.slice(0, 120));
    return { ok: false, code: "http" + res.status, message: text.slice(0, 120) };
  }

  /*
   * 官方返回是双层嵌套（见文档页响应示例）：
   *   { "status":200, "data": { "time":…, "code":0, "msg":"成功", "data":{…业务字段} } }
   * 内层 code=0 才是成功（Go SDK 里也是 IsError() => Code != 0）。
   * 别按 HTTP 200 或外层 code 判成功，否则会把「业务失败」当成有数据用。
   */
  const inner = json.data && typeof json.data === "object" ? json.data : json;
  const rawCode = inner.code !== undefined ? inner.code : json.code;
  /*
   * 成功判定要同时看 HTTP 与业务码：
   *   鉴权失败时网关回 HTTP 439 + {"message":"appkey不存在.."}，没有 code 字段；
   *   只看「code 缺失」会把它误判成成功。
   * 业务码 0 与 200 都当成功（两套公开 SDK 的写法不一致，留容错）。
   */
  const okCode = rawCode === undefined || Number(rawCode) === 0 || Number(rawCode) === 200;
  if (!res.ok || !okCode) {
    return {
      ok: false,
      code: String(res.ok ? rawCode : "http" + res.status),
      message: String(
        inner.msg || inner.message || json.msg || json.message || res.statusText || ""
      ).slice(0, 160),
    };
  }
  const payload = inner.data && typeof inner.data === "object" ? inner.data : inner;
  return { ok: true, data: payload };
}

/** 淘系万能解析：整段分享文本 / 链接 → goodsId + 商品信息与券信息。 */
export async function parseTaobaoContent(content) {
  const r = await call("tb-service/parse-content", { content }, "v1.0.0");
  if (!r.ok) return r;
  const d = r.data || {};
  const info = d.originInfo || {};
  return {
    ok: true,
    goodsId: String(d.goodsId || d.itemId || ""),
    title: String(info.title || d.itemName || "").trim(),
    image: String(info.image || d.mainPic || "").trim(),
    shopName: String(info.shopName || "").trim(),
    price: Number.isFinite(Number(info.price)) ? Number(info.price) : null,
    // 券：amount 面额，startFee 门槛
    coupon:
      Number(info.amount) > 0
        ? { quota: Number(info.startFee) || 0, discount: Number(info.amount) }
        : null,
  };
}

/** 高效转链：goodsId → 带本站 pid 的推广链接、淘口令、短链、券后价。 */
export async function getPrivilegeLink(goodsId) {
  const biz = { goodsId };
  if (PID) biz.pid = PID;
  const r = await call("tb-service/get-privilege-link", biz, "v1.3.1");
  if (!r.ok) return r;
  const d = r.data || {};
  return {
    ok: true,
    couponClickUrl: String(d.couponClickUrl || ""),
    itemUrl: String(d.itemUrl || ""),
    shortUrl: String(d.shortUrl || ""),
    tpwd: String(d.tpwd || d.longTpwd || ""),
    couponInfo: String(d.couponInfo || ""),
    actualPrice: Number.isFinite(Number(d.actualPrice)) ? Number(d.actualPrice) : null,
    originalPrice: Number.isFinite(Number(d.originalPrice)) ? Number(d.originalPrice) : null,
    commissionRate: Number.isFinite(Number(d.maxCommissionRate)) ? Number(d.maxCommissionRate) : null,
  };
}

/**
 * 普通淘宝链接 → 可展示的推广结果。
 * 两步：解析出 goodsId（若调用方已给 itemId 则跳过）→ 高效转链。
 * 返回与前端卡片一致的形状；失败返回 { ok:false, message }。
 */
export async function convertViaDataoke({ input, itemId = "", titleHint = "" } = {}) {
  if (!dataokeConfigured()) {
    return { ok: false, message: "淘宝转链还没配置好，暂时用不了。" };
  }

  let goodsId = String(itemId || "");
  let parsed = null;

  if (!goodsId) {
    parsed = await parseTaobaoContent(String(input || ""));
    if (!parsed.ok) {
      console.error("[dtk] parse-content 失败：", parsed.code, parsed.message);
      return { ok: false, message: "这条淘宝链接解析不了，换一条试试。" };
    }
    goodsId = parsed.goodsId;
  }
  if (!goodsId) return { ok: false, message: "没从这条链接里解析出淘宝商品，换一条试试。" };

  const link = await getPrivilegeLink(goodsId);
  if (!link.ok) {
    console.error("[dtk] get-privilege-link 失败：", link.code, link.message);
    return { ok: false, message: "这件商品暂时转不了，换一件试试。" };
  }

  // 只有商品ID时没有标题/图，补一次解析（多一次调用，但只在缺信息时）
  if (!parsed) {
    const p = await parseTaobaoContent(String(input || `https://item.taobao.com/item.htm?id=${goodsId}`));
    if (p.ok) parsed = p;
  }

  const url = link.couponClickUrl || link.shortUrl || link.itemUrl;
  if (!url) {
    console.error("[dtk] 转链成功但没有链接：", JSON.stringify(link).slice(0, 200));
    return { ok: false, message: "没拿到推广链接，换一件试试。" };
  }

  return {
    ok: true,
    platform: "taobao",
    itemId: goodsId,
    // 大淘客这条路的券信息是接口给的，能判定「有/没有」
    couponKnown: true,
    title: (parsed && parsed.title) || titleHint || "已生成淘宝推广链接",
    image: (parsed && parsed.image) || "",
    shop: (parsed && parsed.shopName) || "",
    price: link.actualPrice ?? (parsed && parsed.price) ?? null,
    originalPrice: link.originalPrice ?? null,
    coupon: (parsed && parsed.coupon) || null,
    couponInfo: link.couponInfo,
    taokouling: link.tpwd,
    shortLink: link.shortUrl || url,
    url,
  };
}