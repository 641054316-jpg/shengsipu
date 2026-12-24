/**
 * 盛世普 · 淘宝客转链接口（服务端）
 * ------------------------------------------------------------------
 * 权限现状（2026-12-23 实测，appkey 35577812）：
 *   ✓ taobao.tbk.tpwd.create   淘口令生成（11655 公用）
 *   ✓ taobao.tbk.spread.get    长链转短链（12340 公用）
 *   ✓ taobao.tbk.item.info.get 商品详情（16189 公用，只认"新商品ID"）
 *   ✗ dg.material.optional / dg.optimus.material / item.convert
 *     【推广者】包虽已在授权列表，但这三个老接口名仍返回 code=11——
 *     新包里装的是升级后的新接口名，老网关上猜不到。
 *
 * 可行路径（2026-12-24 修正后）：
 *   只接受「淘宝联盟 App 分享出来的链接」（m.tb.cn 落地页里内嵌的
 *   uland 券页链接，带 e= 令牌）→ 原样交给 tpwd.create 生成淘口令。
 *   口令内的 m.tb.cn 短链落地后 e= 令牌与原链完全一致、含本站 pid，
 *   页面能正常加载出商品。
 *
 * 曾经走错的路（别再走）：
 *   曾用「提取商品ID + 拼 uland?itemId=…&pid=…」构造链接。生成口令虽然返回成功，
 *   但那种链接没有 e= 令牌，官方 spread.get 判为 uland url invalid，
 *   用户打开显示「粉丝福利购 / 宝贝不见了」。
 *   验证教训：检查落地页时不能只看「含不含 pid」，必须确认页面能加载出商品
 *   （或直接看链接里有没有 e= 令牌）。
 *   普通分享（e.tb.cn）/ 商品直链 / 纯商品编号 拿不到 e= 令牌，官方
 *   item.convert 又是 code=11，所以这条路改由「大淘客」兜底（见 api/dataoke.mjs）：
 *   解析出 goodsId → 高效转链，返回的 couponClickUrl 本身就是带 e= 令牌的
 *   合法联盟链接。未配置 DATAOKE 凭据时退回原来的如实提示，不影响线上。
 *
 * 环境变量：
 *   TAOBAO_APP_KEY / TAOBAO_APP_SECRET  开放平台应用
 *   TAOBAO_ADZONE_ID                    推广位 adzone（116367500101）
 *   TAOBAO_SITE_ID                      媒体ID（3458050098）
 *   TAOBAO_PID                          完整 pid（mm_26428909_3458050098_116367500101）
 * ------------------------------------------------------------------
 */
import crypto from "node:crypto";
import { convertViaDataoke, dataokeConfigured } from "./dataoke.mjs";

const ENDPOINT = "https://eco.taobao.com/router/rest";
const TIMEOUT_MS = 12000;

const env = process.env;
const KEY = (env.TAOBAO_APP_KEY || "").trim();
const SECRET = (env.TAOBAO_APP_SECRET || "").trim();
const PID = (env.TAOBAO_PID || "").trim();
const ADZONE = (env.TAOBAO_ADZONE_ID || "").trim();

export const taobaoConfigured = () => Boolean(KEY && SECRET && PID);

const md5u = (s) => crypto.createHash("md5").update(s, "utf8").digest("hex").toUpperCase();

// 淘宝要求北京时间 GMT+8，格式 yyyy-MM-dd HH:mm:ss
const bjTime = () =>
  new Date(Date.now() + 8 * 3600 * 1000).toISOString().replace("T", " ").slice(0, 19);

// 官方签名：MD5(secret + 按参数名升序的 key+value 拼接 + secret)，结果转大写
function sign(params, secret) {
  const plain = Object.keys(params).sort().map((k) => k + params[k]).join("");
  return md5u(secret + plain + secret);
}

async function call(method, biz = {}) {
  const params = {
    method,
    app_key: KEY,
    timestamp: bjTime(),
    format: "json",
    v: "2.0",
    sign_method: "md5",
    ...biz,
  };
  params.sign = sign(params, SECRET);

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded;charset=utf-8" },
    body: new URLSearchParams(params).toString(),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const text = await res.text();

  try {
    const json = JSON.parse(text);
    if (json.error_response) return json.error_response;
    const key = Object.keys(json).find((k) => k.endsWith("_response"));
    if (!key) return { code: "?", msg: text.slice(0, 120) };
    return json[key];
  } catch {
    return { code: "?", msg: "返回不是 JSON：" + text.slice(0, 120) };
  }
}

/* ---------------- 入参归一化 ---------------- */

const URL_RE = /https?:\/\/[^\s，。、"'<>）)]+/i;
const TB_URL_RE = /^https?:\/\/([a-z0-9-]+\.)*(taobao\.com|tmall\.com|tb\.cn|tmall\.hk)\//i;

/**
 * 把读者粘贴的内容拆成 { url?, itemId?, title? }。
 * 支持：淘宝 App 分享文本（含「标题」和 e.tb.cn 链接）、淘宝联盟分享文本
 * （m.tb.cn）、商品直链（item.taobao.com / detail.tmall.com）、纯商品ID。
 */
export function normalizeTaobaoInput(raw) {
  const text = String(raw || "").trim();
  if (!text) return { error: "先把淘宝商品链接粘贴进来。" };
  if (text.length > 2000) return { error: "内容太长了，只粘贴链接就行。" };

  const urlMatch = text.match(URL_RE);
  const titleMatch = text.match(/「([^」]{4,80})」/);
  const title = titleMatch ? titleMatch[1].trim() : "";

  if (urlMatch) {
    const url = urlMatch[0];
    if (!TB_URL_RE.test(url)) {
      return { error: "目前只支持淘宝/天猫的商品链接。" };
    }
    return { url, title };
  }

  // 纯数字：8-15 位视为商品ID
  const digits = text.replace(/[\s,，]/g, "");
  if (/^\d{8,15}$/.test(digits)) return { itemId: digits, title };

  return { error: "没认出淘宝商品链接。可粘贴商品链接，或从淘宝联盟 App 分享的完整文本。" };
}

/* ---------------- 短链解析 → 商品ID ---------------- */

const UA_MOBILE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) " +
  "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1";

/** 合法的联盟券页链接必须带 e= 令牌（普通分享链接没有它，拼出来的口令打开会是「宝贝不见了」）。 */
export function hasUnionToken(u) {
  return /[?&]e=[A-Za-z0-9%_.-]{40,}/.test(String(u || ""));
}

/**
 * 从 URL 出发找「带 e= 令牌的联盟券页链接」。
 * 命中返回 { unionUrl }；只有商品ID（普通分享 / 直链）返回 { itemId }——
 * 这种没有 e= 令牌，转不了（需要 item.convert 权限，目前 code=11）。
 * 拿不到返回 null。
 */
async function resolveTaobaoTarget(url) {
  const pickUnion = (s) => {
    const m = String(s).match(/https?:\/\/uland\.taobao\.com\/coupon\/edetail[^\s"'<>\\]+/);
    if (!m) return "";
    const u = m[0].replace(/&amp;/g, "&");
    return hasUnionToken(u) ? u : "";
  };

  // 输入本身就是带令牌的联盟链接
  const self = pickUnion(url);
  if (self) return { unionUrl: self };

  const directId = url.match(/[?&]id=(\d{8,15})/) || url.match(/item\/(\d{8,15})/);
  if (directId) return { itemId: directId[1] };

  let current = url;
  for (let hop = 0; hop < 4; hop++) {
    let res;
    try {
      res = await fetch(current, {
        redirect: "manual",
        headers: { "user-agent": UA_MOBILE },
        signal: AbortSignal.timeout(15000),
      });
    } catch {
      return null;
    }
    const loc = res.headers.get("location");
    if (loc) {
      current = new URL(loc, current).href;
      const union = pickUnion(current);
      if (union) return { unionUrl: union };
      continue;
    }
    const body = await res.text();
    // 联盟分享稿：m.tb.cn 页里内嵌带 e= 令牌的 uland 券页链接
    const union = pickUnion(body);
    if (union) return { unionUrl: union };
    const m =
      body.match(/[?&]id=(\d{8,15})/) ||
      body.match(/"itemId":\s*"?(\d{8,15})/) ||
      body.match(/item\/(\d{8,15})/);
    if (m) return { itemId: m[1] };
    return null;
  }
  return null;
}

/* ---------------- 错误翻译 ---------------- */

function mapTbError(result) {
  const code = String(result.code ?? "?");
  const sub = String(result.sub_code ?? "");
  const msg = String(result.sub_msg ?? result.msg ?? "");
  if (code === "15" && sub === "26") return "这条链接淘宝不认。可换从淘宝联盟 App 分享的链接试试。";
  if (code === "15" && msg.includes("新商品ID")) return "这件商品还没被淘宝客收录，暂时转不了。";
  if (code === "15" && (sub === "50001" || msg.includes("无结果"))) return "没查到这件商品，确认链接是否有效。";
  if (code === "11") return "淘宝的关键词转链权限还没生效，请粘贴商品链接。";
  if (code === "27") return "淘宝授权过期，已记录，稍后会修。";
  return "淘宝转链暂时失败，稍后再试。";
}

/* ---------------- 转链主流程 ---------------- */

/**
 * 淘宝转链：分享文本/链接 → 淘口令（含官方标题）+ m.tb.cn 短链。
 * 返回 { ok, platform:"taobao", itemId, taokouling, shortLink, title, url }
 * 或 { ok:false, message }。
 */
export async function convertTaobao({ input } = {}) {
  if (!taobaoConfigured()) {
    return { ok: false, message: "淘宝查券功能还没配置好，暂时用不了。" };
  }

  const norm = normalizeTaobaoInput(input);
  if (norm.error) return { ok: false, message: norm.error };

  let itemId = norm.itemId || "";
  let target = "";
  if (norm.url) {
    const t = await resolveTaobaoTarget(norm.url);
    if (t?.unionUrl) target = t.unionUrl;
    else if (t?.itemId) itemId = t.itemId;
  }
  if (!target) {
    /*
     * 没有可用的联盟链接（无 e= 令牌）。
     * 曾试过「itemId + 本站 pid」拼券页链接：tpwd.create 会返回成功，
     * 但那种链接不是合法联盟链接（spread.get 判 uland url invalid），
     * 用户打开看到「粉丝福利购 / 宝贝不见了」——绝不能再走这条路。
     *
     * 官方 item.convert 是 code=11，所以普通链接改由大淘客兜底（见 api/dataoke.mjs）：
     * 它的 get-privilege-link 返回的 couponClickUrl 本身就是带 e= 令牌的合法
     * 联盟链接（官方文档响应示例可见），还顺带给出标题、主图、券和券后价。
     * 未配置 DATAOKE 凭据时跳过，退回原来的如实提示，不影响线上现有行为。
     */
    if (dataokeConfigured()) {
      const via = await convertViaDataoke({ input, itemId, titleHint: norm.title });
      if (via.ok) return via;
      console.warn("[tb] 大淘客兜底未成功，退回原提示：", via.message);
    }
    return {
      ok: false,
      message: itemId
        ? "这是普通商品链接，暂时转不了。请在淘宝联盟 App（或京粉）里点「分享」复制链接，再粘贴过来。"
        : "没从这条链接里找到可用的淘宝联盟链接。请在淘宝联盟 App（或京粉）里点「分享」复制链接，再粘贴过来。",
    };
  }

  const tp = await call("taobao.tbk.tpwd.create", {
    url: target,
    text: norm.title || "盛世普推荐",
  });
  if (tp.code) {
    console.error(`[tb] tpwd.create 失败：code=${tp.code} ${tp.sub_code || ""} ${String(tp.sub_msg || tp.msg || "").slice(0, 80)}`);
    return { ok: false, message: mapTbError(tp) };
  }

  const model = String(tp.data?.model || "");
  if (!model) {
    console.error("[tb] tpwd.create 成功但没有 model：", JSON.stringify(tp).slice(0, 200));
    return { ok: false, message: "没拿到口令，稍后再试。" };
  }

  // 口令文本末尾带淘宝官方解析出的商品标题
  const shortLink = (model.match(/https?:\/\/m\.tb\.cn\/[A-Za-z0-9.]+/) || [""])[0];
  const apiTitle = (model.match(/https?:\/\/m\.tb\.cn\/\S+\s+(.+)$/) || [])[1]?.trim() || "";

  return {
    ok: true,
    platform: "taobao",
    itemId,
    taokouling: model,
    shortLink,
    // 官方口令这条路拿不到券信息，标记为「未知」，前端不写「暂无优惠券」
    couponKnown: false,
    title: norm.title || apiTitle || "已生成淘宝推广口令",
    url: shortLink || target,
  };
}

/** 淘宝关键词搜索：权限未生效前如实说明（避免读者误以为功能坏了）。 */
export async function searchTaobao() {
  return {
    ok: false,
    message: "淘宝的关键词搜索还没接通，请粘贴淘宝商品链接（App 里复制的那种就行）。",
  };
}
