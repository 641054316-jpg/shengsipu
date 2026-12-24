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
 * 因此采用「构造联盟券页链接」方案（站长提出思路的落地版）：
 *   分享文本/URL → 提取商品ID → 拼接 uland 券页链接（itemId + 本站 pid）
 *   → tpwd.create 生成淘口令（返回文本末尾自带官方商品标题）。
 *
 * 归因验证（2026-12-23）：
 *   口令内 m.tb.cn 短链落地页含本站 pid 与 siteId，
 *   与原始联盟链接的 e= 参数前 352 位一致——佣金归属本账号。
 *   两个不同商品（服饰/食品）实测均成功。
 *
 * 环境变量：
 *   TAOBAO_APP_KEY / TAOBAO_APP_SECRET  开放平台应用
 *   TAOBAO_ADZONE_ID                    推广位 adzone（116367500101）
 *   TAOBAO_SITE_ID                      媒体ID（3458050098）
 *   TAOBAO_PID                          完整 pid（mm_26428909_3458050098_116367500101）
 * ------------------------------------------------------------------
 */
import crypto from "node:crypto";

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

/**
 * 从 URL 出发找转链目标。两种命中：
 *   { itemId }   商品ID（跳转链/页面里抠到 8-15 位数字）→ 后续拼本站 pid 的联盟链接
 *   { unionUrl } 页面里内嵌的 uland 联盟券页链接（只有淘宝联盟 App 分享的稿件才有；
 *                其 pid 是分享者自己的——本站选品场景下分享者就是站长，归因正确）
 * 都拿不到返回 null。
 */
async function resolveTaobaoTarget(url) {
  const direct = url.match(/[?&]id=(\d{8,15})/) || url.match(/item\/(\d{8,15})/);
  if (direct) return { itemId: direct[1] };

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
      const m = current.match(/[?&]id=(\d{8,15})/) || current.match(/item\/(\d{8,15})/);
      if (m) return { itemId: m[1] };
      continue;
    }
    const body = await res.text();
    const m =
      body.match(/[?&]id=(\d{8,15})/) ||
      body.match(/"itemId":\s*"?(\d{8,15})/) ||
      body.match(/item\/(\d{8,15})/);
    if (m) return { itemId: m[1] };
    // 联盟分享稿：m.tb.cn 页里内嵌 uland 券页链接
    const union = body.match(/https?:\/\/uland\.taobao\.com[^\s"'<>\\]+/);
    if (union) return { unionUrl: union[0].replace(/&amp;/g, "&") };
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
    if (t?.itemId) itemId = t.itemId;
    else if (t?.unionUrl) target = t.unionUrl;
  }
  if (!target) {
    if (!itemId) {
      return {
        ok: false,
        message: "这条链接里没提取到商品编号。可换从淘宝联盟 App 分享的链接试试（那种直接支持）。",
      };
    }
    // 构造联盟券页链接：itemId + 本站 pid（绕过被拒的 item.convert）
    target = `https://uland.taobao.com/coupon/edetail?itemId=${itemId}&pid=${PID}`;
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
