/**
 * 盛世普 · 淘宝客转链接口（服务端）
 * ------------------------------------------------------------------
 * 权限与接口（2026-12-24 实测，appkey 35577812）：
 *   ✓ taobao.tbk.tpwd.create   淘口令生成（11655 公用）
 *   ✓ taobao.tbk.spread.get    长链转短链（12340 公用）
 *   ✓ taobao.tbk.dg.material.optional.upgrade  物料搜索·升级版（27939 包）
 *     官方解决「关键词/普通链接 → 合法联盟链接」的新接口。接口名来自 GitHub
 *     社区项目 Vael-KY/Alimama-mcp（纯直连 eco.taobao.com 官方网关，无第三方），
 *     已用本站凭据实测通过：返回的 publish_info.coupon_share_url 带 e= 令牌，
 *     spread.get 认可为合法联盟链接，tpwd.create 能直接生成口令。
 *   ✗ 老接口名 dg.material.optional / dg.optimus.material / item.convert
 *     仍 code=11（权限包升级后旧名不再放行），别再用。
 *
 * 两条可行路径：
 *   1) 淘宝联盟 App 分享的链接（m.tb.cn，落地页内嵌带 e= 令牌的 uland 链接）
 *      → 原样交给 tpwd.create 生成淘口令。
 *   2) 普通分享（e.tb.cn，分享文本自带「商品名」）/ 关键词
 *      → 用 upgrade 物料搜索按商品名找回带 e= 令牌的合法联盟链接，
 *        顺带拿到主图、原价、券后价与券面额，再 tpwd.create 生成口令。
 *      搜索结果缓存 30 分钟（配额只有 24 次/小时，务必复用）。
 *
 * 曾经走错的路（别再走）：
 *   手工拼「uland?itemId=…&pid=…」：tpwd.create 也会返回成功，但那种链接
 *   没有 e= 令牌（spread.get 判 uland url invalid），用户打开显示「宝贝不见了」。
 *   验证教训：不能只看落地页「含不含 pid」，必须确认链接带 e= 令牌。
 *   另注：uland 页面 HTML 里恒定内嵌「宝贝不见了」这段 JS 失败模板文案，
 *   所以「页面里有这句话」不能当作失败的证据——要看有没有 e= 令牌。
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

/*
 * 把读者粘贴的内容拆成 { url?, itemId?, title?, keyword? }。
 *
 * 读者实际会贴这几种，都要能吃下（线上反馈：整串口令直接贴会失败）：
 *   1) 淘宝口令整串  68￥ CZ005 YGrE6qdsxEB￥ https://m.tb.cn/h.jCyLsv8  都市丽人保暖内衣…
 *   2) 带「商品名」的分享文本
 *   3) 只有链接 / 只有商品名 / 只有商品编号
 * 口令格式里商品名固定排在链接后面，所以链接之后那段中文就是标题，
 * 不要求它被「」包着。
 */
function titleAfterUrl(text, url) {
  const i = text.indexOf(url);
  if (i < 0) return "";
  const tail = text.slice(i + url.length);
  const m = tail.match(/[\u4e00-\u9fa5][\u4e00-\u9fa5A-Za-z0-9\s·、，,（）()\-+]{3,79}/);
  return m ? m[0].trim().slice(0, 80) : "";
}

export function normalizeTaobaoInput(raw) {
  const text = String(raw || "").trim();
  if (!text) return { error: "先粘贴淘宝商品链接，或输入商品名。" };
  if (text.length > 2000) return { error: "内容太长了，只粘贴链接或商品名就行。" };

  const urlMatch = text.match(URL_RE);
  const bracket = text.match(/「([^」]{4,80})」/);

  if (urlMatch) {
    const url = urlMatch[0];
    if (!TB_URL_RE.test(url)) {
      return { error: "目前只支持淘宝/天猫的商品。" };
    }
    // 标题优先取「」里的，没有就取链接后面那段中文
    const title = bracket ? bracket[1].trim() : titleAfterUrl(text, url);
    return { url, title };
  }

  // 纯数字：8-15 位视为商品ID
  const digits = text.replace(/[\s,，]/g, "");
  if (/^\d{8,15}$/.test(digits)) return { itemId: digits, title: "" };

  // 纯文字：当作商品名，交给物料搜索
  const plain = text.replace(/[\s,，]/g, "");
  if (plain.length >= 2 && plain.length <= 60 && /^[\u4e00-\u9fa5A-Za-z0-9]+$/.test(plain)) {
    return { keyword: plain };
  }

  // 兜底：长文本里抠「」标题（整串里没有链接的分享文案）
  if (bracket) return { keyword: bracket[1].trim().slice(0, 60) };

  return { error: "没看懂这段内容。可以粘贴淘宝的商品链接，或直接输入商品名。" };
}

/* ---------------- 短链解析 → 商品ID ---------------- */

const UA_MOBILE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) " +
  "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1";

export function hasUnionToken(u) {
  return /[?&]e=[A-Za-z0-9%_.-]{40,}/.test(String(u || ""));
}

/*
 * 能直接拿去生成口令的两种合法形态：
 *   1) 带 e= 令牌的券页链接
 *   2) 淘宝自己生成的分享券页：带 itemId + 我们自己的 pid + union_lens
 *      （实测 m.tb.cn 落地页属于这种，tpwd.create 接受它，且生成的口令落地
 *       仍保留我们的 pid，归因不丢）
 * 红线：绝不能自己拼 uland?itemId=…&pid=…。「没有平台给的 union_lens」就说明
 * 这不是真实分享链接，那样生成的口令打开是「宝贝不见了」——线上踩过。
 */
export function isUsableUnionUrl(u) {
  const s = String(u || "");
  if (hasUnionToken(s)) return true;
  const pid = (s.match(/[?&]pid=(mm_[0-9_]+)/) || [])[1] || "";
  return Boolean(
    PID && pid === PID && /[?&]itemId=\d{8,15}/.test(s) && s.includes("union_lens")
  );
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
    return isUsableUnionUrl(u) ? u : "";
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

/* ---------------- 官方物料搜索·升级版（27939） ---------------- */

/*
 * taobao.tbk.dg.material.optional.upgrade 是 2024-12 合规升级后的新搜索接口，
 * 也是官方给出的「关键词/商品名 → 合法联盟链接」通路：
 * 返回的 publish_info.coupon_share_url 带 e= 令牌，spread.get 认可，
 * tpwd.create 可直接生成口令；顺带给出主图、原价、券后价与券面额。
 * 老名字 dg.material.optional / item.convert 仍是 code=11，别再用。
 *
 * 配额只有 24 次/小时，所以结果按查询词缓存 30 分钟。
 */
const SEARCH_TTL_MS = 30 * 60 * 1000;
const searchCache = new Map();

const cacheKey = (q) => String(q || "").trim().toLowerCase();

function getCached(key) {
  const hit = searchCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > SEARCH_TTL_MS) {
    searchCache.delete(key);
    return null;
  }
  return hit.items;
}

function setCache(key, items) {
  if (searchCache.size > 200) searchCache.delete(searchCache.keys().next().value);
  searchCache.set(key, { at: Date.now(), items });
}

// 6-gram 包含率：判断搜到的商品是不是就是这件（分享文本里的「商品名」是官方原文，
// 正常应接近 1.0；低于阈值宁可说搜不到，也不认错商品）
function titleSimilarity(a, b) {
  const norm = (s) => String(s || "").replace(/[^0-9a-zA-Z\u4e00-\u9fa5]/g, "").toLowerCase();
  const A = norm(a);
  const B = norm(b);
  if (!A || !B) return 0;
  const n = 6;
  if (A.length <= n) return B.includes(A) ? 1 : 0;
  let hit = 0;
  let tot = 0;
  for (let i = 0; i + n <= A.length; i++, tot++) {
    if (B.includes(A.slice(i, i + n))) hit++;
  }
  return tot ? hit / tot : 0;
}

// 券在 price_promotion_info.final_promotion_path_list 里（coupon_info 常为空）
function pickCoupon(ppi) {
  const list = ppi?.final_promotion_path_list?.final_promotion_path_map_data || [];
  for (const p of list) {
    const desc = String(p.promotion_desc || "");
    let m = desc.match(/满\s*(\d+(?:\.\d+)?)\s*减\s*(\d+(?:\.\d+)?)/);
    if (m) return { quota: Number(m[1]), discount: Number(m[2]) };
    m = desc.match(/立减\s*(\d+(?:\.\d+)?)/);
    if (m) return { quota: 0, discount: Number(m[1]) };
  }
  return null;
}

function normalizeUpgradeItem(it) {
  const bi = it.item_basic_info || {};
  const ppi = it.price_promotion_info || {};
  const pub = it.publish_info || {};
  const fix = (u) => (String(u || "").startsWith("//") ? "https:" + String(u) : String(u || ""));
  const share = fix(pub.coupon_share_url);
  const click = fix(pub.click_url);
  // 只认带 e= 令牌的那条；没有令牌就是「宝贝不见了」的来源，宁可不给
  const url = hasUnionToken(share) ? share : hasUnionToken(click) ? click : "";
  const price = Number(ppi.final_promotion_price ?? ppi.zk_final_price);
  const original = Number(ppi.reserve_price ?? ppi.zk_final_price);
  return {
    itemId: String(it.item_id || ""),
    title: String(bi.title || "").trim(),
    image: String(bi.pict_url || bi.white_image || "").trim(),
    shop: String(bi.shop_title || "").trim(),
    price: Number.isFinite(price) ? price : null,
    originalPrice: Number.isFinite(original) ? original : null,
    coupon: pickCoupon(ppi),
    url,
  };
}

async function searchUnionItems(query, pageSize = 5) {
  const key = cacheKey(query);
  const cached = getCached(key);
  if (cached) return cached;
  if (!ADZONE) return [];

  const r = await call("taobao.tbk.dg.material.optional.upgrade", {
    q: String(query).slice(0, 60),
    page_no: "1",
    page_size: String(Math.min(Math.max(Number(pageSize) || 5, 1), 20)),
    platform: "2",
    adzone_id: ADZONE,
  });
  if (r.code) {
    console.error(
      `[tb] upgrade 失败：code=${r.code} ${r.sub_code || ""} ${String(r.sub_msg || r.msg || "").slice(0, 80)}`
    );
    return [];
  }
  const raw = Array.isArray(r.result_list?.map_data) ? r.result_list.map_data : [];
  const items = raw.map(normalizeUpgradeItem).filter((x) => x.url && x.title);
  setCache(key, items);
  return items;
}

/** query → 最匹配的一件（exact=true 时要求标题高度相似） */
async function searchUnionByQuery(query, { exact = true, pageSize = 5 } = {}) {
  const items = await searchUnionItems(query, pageSize);
  if (!items.length) return null;
  if (!exact) return items[0];
  const scored = items
    .map((x) => ({ x, s: titleSimilarity(query, x.title) }))
    .sort((a, b) => b.s - a.s);
  return scored[0].s >= 0.6 ? scored[0].x : null;
}

/* ---------------- 错误翻译 ---------------- */

function mapTbError(result) {
  const code = String(result.code ?? "?");
  const sub = String(result.sub_code ?? "");
  const msg = String(result.sub_msg ?? result.msg ?? "");
  // 提示只说「能不能用、下一步做什么」，不出现平台内部词（联盟/推广/转链/权限）
  if (code === "15" && sub === "26") return "这条链接暂时用不了，换一条淘宝商品链接，或直接输入商品名试试。";
  if (code === "15" && msg.includes("新商品ID")) return "这件商品暂时查不到，换一件试试。";
  if (code === "15" && (sub === "50001" || msg.includes("无结果"))) return "没查到这件商品，确认链接是否还有效。";
  if (code === "11") return "这个功能还在接入中，先试试直接输入商品名。";
  if (code === "27") return "暂时查不到，已记录，稍后再试。";
  return "暂时查不到，稍后再试。";
}

/* ---------------- 转链主流程 ---------------- */

/**
 * 淘宝转链主流程。有商品名时优先走物料搜索，原因见下方注释；
 * 只有链接（没名字）时才直接用链接解析出的联盟链接。
 * 返回 { ok, platform:"taobao", itemId, taokouling, shortLink, title, url, ... }
 * 或 { ok:false, message }。
 */
export async function convertTaobao({ input } = {}) {
  if (!taobaoConfigured()) {
    return { ok: false, message: "这个功能暂时用不了。" };
  }

  const norm = normalizeTaobaoInput(input);
  if (norm.error) return { ok: false, message: norm.error };

  let itemId = norm.itemId || "";
  let linkTarget = "";
  if (norm.url) {
    const t = await resolveTaobaoTarget(norm.url);
    if (t?.unionUrl) linkTarget = t.unionUrl;
    else if (t?.itemId) itemId = t.itemId;
  }

  const query = norm.title || norm.keyword || "";
  let target = "";
  let hit = null;

  /*
   * 有商品名就先走物料搜索，不要一上来就用链接解析出的那条：
   *   - 搜索返回的是带 e= 令牌的券页链接（实测口令落地正常）；
   *     整串口令里的 m.tb.cn 解析出来的是 itemId 形式的链接，
   *     tpwd.create 虽然也接受，但拿不到主图、价格和券，卡片信息不全。
   *   - 搜索还顺带给出图/原价/券后价，读者一眼能确认是哪件商品。
   * 搜不到（相似度不够或该商品没被收录）时退回链接本身，整串仍可用。
   * 只有链接、没有名字时不发搜索请求，省配额。
   */
  if (query) {
    hit = await searchUnionByQuery(query, { exact: Boolean(norm.title) });
    if (hit?.url) {
      target = hit.url;
      if (!itemId) itemId = hit.itemId || "";
    }
  }
  if (!target) target = linkTarget;

  if (!target) {
    return {
      ok: false,
      message: query
        ? "没找到这件商品，换个说法或换一件试试。"
        : "这条链接里没找到商品信息，可以重新粘贴淘宝商品链接，或直接输入商品名。",
    };
  }

  const tp = await call("taobao.tbk.tpwd.create", {
    url: target,
    text: norm.title || hit?.title || "盛世普推荐",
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
    // 走物料搜索时券信息是接口给的，能判定「有/没有」；
    // 直接用站长分享的联盟链接时无法判断，前端整块不显示（不谎报）
    couponKnown: Boolean(hit),
    image: hit?.image || "",
    shop: hit?.shop || "",
    price: hit?.price ?? null,
    originalPrice: hit?.originalPrice ?? null,
    coupon: hit?.coupon || null,
    title: hit?.title || norm.title || apiTitle || "已生成淘宝优惠口令",
    url: shortLink || target,
  };
}

/** 淘宝关键词搜索：官方 upgrade 物料搜索，返回带合法联盟链接的商品列表。 */
export async function searchTaobao(q, limit = 8) {
  if (!taobaoConfigured()) {
    return { ok: false, message: "这个功能暂时用不了。" };
  }
  const query = String(q || "").trim();
  if (!query) return { ok: false, message: "先输入商品名。" };

  const items = await searchUnionItems(query, Math.min(Math.max(limit, 1), 20));
  if (!items.length) {
    return { ok: false, message: "没找到相关商品，换个词试试。" };
  }
  return {
    ok: true,
    items: items.slice(0, limit).map((x) => ({ ...x, go: x.url })),
  };
}
