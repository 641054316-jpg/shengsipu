/**
 * 盛世普 · 京东联盟转链接口（服务端）
 * ------------------------------------------------------------------
 * 前端 /api/promo/convert 调这里；app_key / secret 只在服务端，绝不下发浏览器。
 *
 * 环境变量（缺任一项则接口如实返回「未配置」，不返回假数据）：
 *   JD_UNION_APP_KEY        联盟应用 appkey
 *   JD_UNION_APP_SECRET     联盟应用 secret
 *   JD_UNION_SITE_ID        网站 ID / APP ID / 流量媒体 ID（必填）
 *   JD_UNION_POSITION_ID    推广位 ID（可选，但建议填）
 *   JD_UNION_SCENE_ID       场景 ID，默认 2
 *                           1 = 只收联盟商品ID / 联盟商品链接
 *                           2 = 支持京东主站商品ID、商品链接 ← 需要联盟后台申请权限
 *
 * 为什么默认 2：
 *   读者粘贴进来的是京东商品页链接（item.jd.com/xxx.html）或 SKU。
 *   官方文档写明「单品转链时 sceneId=2 支持入参京东主站商品ID、京东商品链接；
 *   其他场景仅支持入参联盟商品ID、联盟商品链接」。所以不申请 sceneId=2，
 *   这个功能对读者就是不可用的。
 *
 * 注意 siteId 的备案要求（官方原文）：
 *   「投放链接的网址或应用必须与传入的网站 ID/AppID 备案一致，否则订单会判
 *    『无效-来源与备案网址不符』」
 *   → 联盟后台里 4111954500 这个网站 ID 的备案网址必须是 shengsipu.com，
 *     否则链接点得通、佣金拿不到。
 * ------------------------------------------------------------------
 */
import crypto from "node:crypto";

const ENDPOINT = "https://api.jd.com/routerjson";
const TIMEOUT_MS = 8000;

const env = process.env;

const KEY = (env.JD_UNION_APP_KEY || "").trim();
const SECRET = (env.JD_UNION_APP_SECRET || "").trim();
const SITE = (env.JD_UNION_SITE_ID || "").trim();
const POS = (env.JD_UNION_POSITION_ID || "").trim();
const SCENE = Number(env.JD_UNION_SCENE_ID || 2);
// 显式指定 JD_UNION_SCENE_ID 时强制使用该值；否则按链接类型自动选择（见 pickScene）
const SCENE_FORCED = Boolean(env.JD_UNION_SCENE_ID);

export const configured = () => Boolean(KEY && SECRET && SITE);

/* ---------------- 本站短链（/g/<code>） ---------------- */

/*
 * 为什么不用 u.jd.com：京东开放接口的出参只有长链 clickURL（文档注明长期有效），
 * u.jd.com 短链只在联盟后台网页里生成，接口拿不到。
 * 所以用本站域名做短链：/g/<code> → 服务端现算联盟长链 → 302 跳转。
 * pid 就在联盟长链里，佣金归因不变。
 *
 * 编码可逆且不落库：商品编号逐位换成打散的字母、再整体倒序。
 * 没有映射表要维护，服务重启后旧短链依然有效。
 */
const DIGIT_LETTERS = "mjnkhbvgcf";

export function skuToCode(sku) {
  const s = String(sku || "").replace(/\D/g, "");
  if (!/^\d{6,20}$/.test(s)) return "";
  return [...s].map((d) => DIGIT_LETTERS[Number(d)]).reverse().join("");
}

export function codeToSku(code) {
  const s = String(code || "").toLowerCase();
  if (!/^[a-z]{6,24}$/.test(s)) return "";
  const digits = [...s].reverse().map((ch) => DIGIT_LETTERS.indexOf(ch));
  // 字母表只有 10 个；indexOf 出 -1 说明 code 被改过，直接拒
  if (digits.some((n) => n < 0)) return "";
  const sku = digits.join("");
  return /^\d{6,20}$/.test(sku) ? sku : "";
}

const md5u = (s) => crypto.createHash("md5").update(s, "utf8").digest("hex").toUpperCase();

// 京东要求北京时间 GMT+8，格式 yyyy-MM-dd HH:mm:ss，允许误差 10 分钟
const bjTime = () =>
  new Date(Date.now() + 8 * 3600 * 1000).toISOString().replace("T", " ").slice(0, 19);

// 官方签名：MD5(secret + 按参数名升序的 key+value 拼接 + secret)，结果转大写
function sign(params, secret) {
  const plain = Object.keys(params).sort().map((k) => k + params[k]).join("");
  return md5u(secret + plain + secret);
}

/**
 * 按 materialId 的形态选择 sceneId。
 * 官方文档：sceneId=2 才收京东主站商品ID/商品链接；其他场景只收联盟商品ID/联盟商品链接。
 * 所以不能全局写死一个值——精选商品是联盟商品链接（sceneId=1），
 * 读者粘贴的主站链接才需要 sceneId=2（该权限需单独申请）。
 */
function pickScene(materialId) {
  if (SCENE_FORCED) return SCENE;
  // 京东主站商品页 / 移动站 / 3.cn 单品链接，或纯数字 SKU → 只有 sceneId=2 认
  if (/^https?:\/\/(item\.(m\.)?jd\.com|3\.cn)\//i.test(materialId)) return 2;
  if (/^\d{6,20}$/.test(materialId)) return 2;
  // 联盟商品ID、联盟商品链接（jingfen.jd.com/detail/...）→ sceneId=1
  return 1;
}

/* ---------------- 从联盟推广链接解析商品信息 ---------------- */

/*
 * 为什么这一步可行（之前的判断错了，这里记下正确结论）：
 *   京东联盟后台/京粉里，站长能给「任意商品」手工生成推广链接，
 *   形态是 union-click.jd.com/jdc?... 或 u.jd.com/xxxx。
 *   这类链接本身就是联盟物料，promotion.common.get 直接接受（sceneId=1，code=200），
 *   所以「粘贴链接 → 换成带自己 siteId 的推广链接」这条路对任意商品都成立。
 *   不受 sceneId=2 限制；只有京东主站链接（item.jd.com/xxx.html）和裸 SKU 才受限制。
 *
 * 顺着这类链接还能拿到商品本身的信息：
 *   链接页里带一个 /jda? 二次跳转，跟过去就落到 item.m.jd.com/product/<sku>.html，
 *   商品页里能取到标题、主图、券文案。用它来补齐「图 + 标题 + 券」。
 */

const UA_MOBILE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) " +
  "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1";

const isPromoLink = (s) =>
  /^https?:\/\/(union-click\.jd\.com|u\.jd\.com)\//i.test(String(s || ""));

/** 从任意输入里取京东商品编号（SKU）。 */
const skuOf = (s) => {
  const m = String(s || "").match(/(\d{6,20})/);
  return m ? m[1] : "";
};

/**
 * 直接抓京东商品页，取标题与主图。
 *
 * 为什么单独要这个函数：
 *   promotion.common.get 对「京东主站链接 / 裸 SKU」会拒（需要 sceneId=2 权限），
 *   但那不代表什么都取不到——商品页本身是公开的，标题和主图能拿到。
 *   拿到这两样，就能在读者贴主站链接时给出有意义的反馈，而不是一句
 *   「功能没开通」把人挡在门外。
 *
 * 取不到（下架、跳转、结构变化）就返回 null，不编造。
 */
async function fetchProductInfo(sku) {
  const key = String(sku || "").trim();
  if (!/^\d{6,20}$/.test(key)) return null;
  try {
    const page = await fetchPage(`https://item.m.jd.com/product/${key}.html`);
    const title = ((page.body.match(/<title>([^<]*)<\/title>/) || [])[1] || "")
      .replace(/【[^】]*】.*$/, "")
      .trim();
    // 标题里还带平台名时剥掉，只留商品名
    const clean = title.replace(/[-_|]\s*京东.*$/, "").trim();
    if (!clean) return null;

    const imgRel = (page.body.match(/"imageurl":"([^"]+)"/) || [])[1] || "";
    const image = imgRel
      ? imgRel.startsWith("http")
        ? imgRel
        : "https://img14.360buyimg.com/n1/" + imgRel
      : "";

    return {
      sku: key,
      title: clean,
      image,
      priceHidden: /登录查看价格/.test(page.body),
      url: `https://item.jd.com/${key}.html`,
    };
  } catch (e) {
    console.warn(`[promo] 取商品信息失败 ${key}：${e.message}`);
    return null;
  }
}

async function fetchPage(url, timeout = 8000) {
  const res = await fetch(url, {
    headers: { "user-agent": UA_MOBILE, accept: "text/html,application/xhtml+xml" },
    redirect: "follow",
    signal: AbortSignal.timeout(timeout),
  });
  return { finalUrl: res.url || url, body: await res.text() };
}

/**
 * 顺着推广链接跳到真正的商品页；跳不到商品页就返回 null（比如落到活动页）。
 *
 * 注意：京东这条跳转会随机分流——实测同一链接 10 次里有 3 次落到
 * pro.m.jd.com/mall/active/… 这种活动页，落过去就没有商品信息。
 * 所以这里重试有限次数（最多 3 次），任一次落到商品页就采用。
 */
async function resolvePromoLink(url, attempts = 3) {
  for (let i = 0; i < attempts; i++) {
    const r = await tryResolveOnce(url);
    if (r) return r;
    if (i < attempts - 1) await new Promise((ok) => setTimeout(ok, 250));
  }
  return null;
}

async function tryResolveOnce(url) {
  let page = await fetchPage(url);

  // 短链/长链落地页里带一个 /jda? 的二次跳转，再跟一次才到商品页
  const jda = (page.body.match(/https:\/\/u(?:nion-click)?\.jd\.com\/jda\?[^"'<>\s]+/) || [])[0];
  if (jda) {
    try {
      page = await fetchPage(jda);
    } catch {
      /* 跟丢了就用第一次的结果 */
    }
  }

  const sku =
    (page.finalUrl.match(/product\/(\d{6,20})/) ||
      page.finalUrl.match(/\/(\d{6,20})\.html/)) ||
    [];

  const title = ((page.body.match(/<title>([^<]*)<\/title>/) || [])[1] || "")
    .replace(/【[^】]*】.*$/, "")
    .trim();

  // 落不到商品页（活动页 /mall/active/…）时，商品信息取不到，如实返回 null
  if (!sku[1] || !title) return null;

  const imgRel = (page.body.match(/"imageurl":"([^"]+)"/) || [])[1] || "";
  const image = imgRel
    ? imgRel.startsWith("http")
      ? imgRel
      : "https://img14.360buyimg.com/n1/" + imgRel
    : "";

  /*
   * 不要从商品页 HTML 里正则抓「满X减Y / 立减N」。
   * 实测教训：这类文案大多是【京东支付首单立减8元】这类支付优惠，
   * 或者是页面推荐位里别的商品，不是本商品的券；而本商品自己的券容器
   * （#couponList）在服务端抓到的页面里是空的（券靠 JS 异步渲染）。
   * 抓错了会把支付优惠当成商品券展示，属于误导读者，所以这里一律不提取。
   * 需要券信息时走 /api/promo/search 那条路——券直接来自联盟接口的
   * couponInfo.couponList，是可信的结构化数据。
   *
   * 用 null 表示「不知道」，不能用 [] 表示「没有」：这条路确实无法判断
   * 该商品有没有券，前端据此不显示任何券状态，而不是谎报「暂无优惠券」。
   */
  const coupons = null;

  return {
    sku: sku[1],
    title,
    image,
    coupons,
    // 京东部分商品「登录查看价格」，这里不编造价格
    priceHidden: /登录查看价格/.test(page.body),
  };
}

/* ---------------- 错误码 → 给读者看的话 ---------------- */

// 这些是接口层的“这台机器/这个应用”的问题，读者不该看到，记日志即可。
const INTERNAL = new Set([
  "400", "403", "429", "500", "601",
  "1002021", "1002024", "2001212", "2001215", "2001605", "2001606",
  "2001607", "2001608", "2001610", "2001701", "2001702",
]);

// 这些是“这件商品/这条链接”的问题，可以直接告诉读者怎么办。
const MESSAGES = {
  "2001101": "这个链接格式认不出来，换成商品详情页的链接再试。",
  "2001102": "这个链接认不出来，换成商品详情页的链接再试。",
  "2001104": "这件商品暂时不支持，换一件试试。",
  "2001106": "这件商品暂时不支持。",
  "2001107": "这个页面不支持转链。",
  "2001703": "这条链接不符合要求，换成商品详情页的链接再试。",
  "2001706": "查券功能还没开通权限，暂时用不了。",
  "2001707": "认不出这件商品，请粘贴京东商品详情页的链接（不是搜索页或活动页）。",
  "2001215": "配置有误，已记录，稍后会修。",
};

/* ---------------- 入参归一化 ---------------- */

/**
 * 把读者粘贴的内容转成 materialId。
 * 支持：京东商品页链接 / 移动站链接 / 3.cn 单品链接 / 纯 SKU 数字。
 * 返回 { materialId } 或 { error: "给读者看的话" }。
 */
export function normalizeInput(raw) {
  const text = String(raw || "").trim();
  if (!text) return { error: "先把商品链接粘贴进来。" };
  // 联盟推广链接（union-click.jd.com/jdc?...）本身就很长，实测 700 字符左右，
  // 留足余量；只粘贴链接本身，不要把整段分享文案贴进来。
  if (text.length > 2000) return { error: "内容太长了，只粘贴链接本身就行。" };

  // 1. 从文本里抠出第一个 http(s) 链接（读者常把口令和链接一起粘进来）
  const urlMatch = text.match(/https?:\/\/[^\s，。、"'<>）)]+/i);
  if (urlMatch) {
    const url = urlMatch[0];
    // 只放行京东系的商品地址，避免把本站变成一个任人使用的开放转发器
    if (!/^https?:\/\/([a-z0-9-]+\.)*(jd\.com|jd\.hk|3\.cn)\//i.test(url)) {
      return { error: "目前只支持京东的商品链接。" };
    }
    // 3.cn 短链不是单品链接时京东会自己拒，交给接口判断
    return { materialId: url };
  }

  // 2. 纯数字视为 SKU（京东主站商品ID）
  const digits = text.replace(/[\s,，]/g, "");
  if (/^\d{6,20}$/.test(digits)) return { materialId: digits };

  return { error: "没认出商品链接，请粘贴京东商品详情页的链接。" };
}

/* ---------------- 调用联盟接口 ---------------- */

async function callUnion(method, biz) {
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

  const res = await fetch(ENDPOINT, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const text = await res.text();

  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error("联盟接口返回的不是 JSON：" + text.slice(0, 120));
  }

  const key = Object.keys(json).find((k) => k.endsWith("_responce"));
  if (!key) throw new Error("联盟接口返回结构异常：" + text.slice(0, 120));

  let payload = json[key].getResult ?? json[key].queryResult ?? json[key].result ?? null;
  if (typeof payload === "string") {
    try { payload = JSON.parse(payload); } catch { /* 保持字符串 */ }
  }
  if (!payload || typeof payload !== "object") {
    throw new Error("联盟接口无结果：" + text.slice(0, 120));
  }
  return payload; // { code, message, data }
}

/**
 * 转链主流程。
 * 返回 { ok: true, shortUrl, couponText? } 或 { ok: false, message }。
 * 任何内部错误都在这里被翻译成人话，不把接口原文抛给读者。
 */
export async function convert({ platform, input } = {}) {
  if (platform && platform !== "jd") {
    return { ok: false, message: "目前只接通了京东，其他平台还在做。" };
  }
  if (!configured()) {
    return { ok: false, message: "查券功能还没配置好，暂时用不了。" };
  }

  const norm = normalizeInput(input);
  if (norm.error) return { ok: false, message: norm.error };

  const scene = pickScene(norm.materialId);
  const req = {
    materialId: norm.materialId,
    siteId: SITE,
    sceneId: scene,
    // 同时要一份京口令。不是所有商品都有——文档写明「匹配到红包活动有效配置
    // 才会返回」，实测多款商品均无。没有就如实为 null，前端据此提示，不编造。
    command: 1,
  };
  if (POS) req.positionId = POS;

  let result;
  try {
    result = await callUnion("jd.union.open.promotion.common.get", { promotionCodeReq: req });
  } catch (e) {
    console.error("[promo] 调用失败：", e.message);
    return { ok: false, message: "查券服务暂时不可用，稍后再试。" };
  }

  const code = String(result.code ?? "?");
  if (code === "200") {
    const url = result.data?.clickURL || result.data?.shortURL || "";
    if (!url) {
      console.error("[promo] code=200 但没有链接：", JSON.stringify(result).slice(0, 200));
      return { ok: false, message: "没拿到链接，换一件试试。" };
    }
    // 输入是联盟推广链接时，顺带把商品信息（图/标题/券）解析出来。
    // 解析失败不影响转链结果——链接已经拿到了，商品信息只是锦上添花。
    let product = null;
    if (isPromoLink(norm.materialId)) {
      try {
        product = await resolvePromoLink(norm.materialId);
      } catch (e) {
        console.warn("[promo] 商品信息解析失败（不影响转链）：", e.message);
      }
    }
    // code = 本站短链编码（/g/<code>）。由商品编号算出，可逆、不落库。
    // 贴链接进来的商品能从落地页解析出 sku，所以也能给短链；
    // 解析不出（落到活动页）就没有 code，前端退回长链。
    const code = skuToCode(product?.sku || "");
    return { ok: true, shortUrl: url, code, command: result.data?.jCommand || null, product };
  }

  /*
   * 转链失败时，如果输入是「京东主站链接 / 裸 SKU」，别只回一句权限提示。
   *
   * 场景：读者贴 https://item.jd.com/67156343434.html。
   * 这类输入要 sceneId=2 权限才转得动（官方规则，不是配置问题），但商品本身
   * 是公开的——标题和主图都能抓到。所以这里把商品信息捞出来一起返回，
   * 前端就能显示「这是哪件商品」并给出下一步（去联盟后台生成链接，
   * 再把那条链接贴回来）。比一句「功能没开通」有用得多。
   *
   * 抓不到商品信息时照样返回，只是没有 product。
   */
  const sku = skuOf(norm.materialId);
  if (sku) {
    const info = await fetchProductInfo(sku);
    if (info) {
      return {
        ok: false,
        needPromoLink: true,
        product: info,
        message:
          "这件商品能确认到，但京东没开放「主站链接直接转链」的接口权限。" +
          "请在京东联盟后台对这件商品生成一条链接，再把它贴到上面即可。",
      };
    }
  }

  // 非 200：区分“读者能自己解决”和“站点侧要修”
  const msg = MESSAGES[code];
  if (msg) return { ok: false, message: msg };

  if (INTERNAL.has(code)) {
    console.error(`[promo] 接口返回 ${code}：${result.message || ""}`);
    return { ok: false, message: "查券暂时用不了，稍后再试。" };
  }

  console.warn(`[promo] 未归类的返回码 ${code}：${result.message || ""}`);
  return { ok: false, message: "这件商品没查到，换一件或稍后再试。" };
}

/* ---------------- 精选商品（不需要 sceneId=2 权限） ---------------- */

/** 把联盟返回的商品整理成前端直接可用的形状；缺关键字段的整条丢掉，不用占位数据凑数。 */
function normalizeItem(it) {
  if (!it || !it.itemId || !it.materialUrl) return null;

  const price = Number(it.priceInfo?.price);
  const couponPrice = Number(it.priceInfo?.lowestCouponPrice);

  // 券：优先挑 isBest，没有就取面额最大的那张
  const list = Array.isArray(it.couponInfo?.couponList) ? it.couponInfo.couponList : [];
  const best =
    list.find((c) => c && c.isBest === 1) ||
    list
      .filter((c) => c && Number(c.discount) > 0)
      .sort((a, b) => Number(b.discount) - Number(a.discount))[0] ||
    null;

  return {
    // 京东主站商品ID（spuid 即 SKU），用于按 SKU 反查和去重
    sku: String(it.spuid || it.skuId || ""),
    title: String(it.skuName || "").trim(),
    price: Number.isFinite(price) ? price : null,
    couponPrice: Number.isFinite(couponPrice) ? couponPrice : null,
    coupon: best
      ? { quota: Number(best.quota) || 0, discount: Number(best.discount) || 0 }
      : null,
    commissionShare: Number(it.commissionInfo?.commissionShare) || null,
    sales30d: Number(it.inOrderCount30Days) || null,
    image: it.imageInfo?.whiteImage || it.imageInfo?.imageList?.[0]?.url || "",
    shop: String(it.shopInfo?.shopName || ""),
    // 交给 convert() 转链用的原料；不下发成可点击外链，跳转统一走本站短链 /g/<code>
    materialUrl: "https://" + String(it.materialUrl).replace(/^https?:\/\//, ""),
  };
}

/* ---------------- 商品索引（供「输入商品 → 出结果」使用） ---------------- */

/**
 * 为什么要自建索引：
 *   goods.jingfen.query 的 keyword 参数会被服务端静默忽略（传「唇膏」「洗衣液」
 *   返回的首条完全相同），所以没法靠接口做关键词搜索。
 *   而 promotion.common.get 只认联盟商品ID/联盟商品链接，读者手里的
 *   「京东主站链接 / SKU」必须先换成联盟商品链接才转得动。
 *   于是：定期把频道商品拉进内存，按 SKU 和标题建索引，用它来做查询。
 *
 * 覆盖范围就是频道商品池（约 600+ 款），不是全京东。不在池里的商品如实说查不到。
 */
const INDEX_TTL_MS = 30 * 60 * 1000; // 30 分钟重建一次
let INDEX = { at: 0, items: [], bySku: new Map() };
let INDEX_BUILDING = null;

async function buildIndex() {
  const bySku = new Map();
  // 频道 1/2/3/4/8 有货；5/6/7 实测返回 202/401
  const channels = [1, 2, 3, 4, 8];
  let okCalls = 0;
  for (const eliteId of channels) {
    for (let page = 1; page <= 3; page++) {
      try {
        const r = await callUnion("jd.union.open.goods.jingfen.query", {
          goodsReq: { eliteId, pageIndex: page, pageSize: 50 },
        });
        const code = String(r.code);
        if (code !== "200") break; // 202=到底 401/其他=该频道不可用
        const list = Array.isArray(r.data) ? r.data : [];
        for (const raw of list) {
          const it = normalizeItem(raw);
          if (it && it.sku && !bySku.has(it.sku)) bySku.set(it.sku, it);
        }
        okCalls++;
        if (list.length < 50) break;
      } catch (e) {
        console.warn(`[promo] 建索引 ${eliteId}/${page} 失败：${e.message}`);
        break;
      }
      // 串行 + 小间隔，避免触发联盟 429 限频
      await new Promise((r) => setTimeout(r, 120));
    }
  }
  if (!bySku.size) throw new Error("索引为空");
  console.log(`[promo] 索引已建：${bySku.size} 款商品（成功调用 ${okCalls} 次）`);
  return { at: Date.now(), items: [...bySku.values()], bySku };
}

async function getIndex() {
  const fresh = INDEX.items.length && Date.now() - INDEX.at < INDEX_TTL_MS;
  if (fresh) return INDEX;
  // 并发请求共用同一次构建，避免重复打接口
  if (!INDEX_BUILDING) {
    INDEX_BUILDING = buildIndex()
      .then((built) => { INDEX = built; return built; })
      .finally(() => { INDEX_BUILDING = null; });
  }
  return INDEX_BUILDING;
}

/**
 * 按用户输入查商品。
 * 支持三种输入：
 *   1) 纯 SKU（6-20 位数字）→ 精确匹配
 *   2) 京东商品链接 → 取出里面的 SKU 再精确匹配
 *   3) 关键词 → 标题分词包含匹配
 * 返回不超过 limit 条，每条都带出图/标题/券/跳转地址。
 */
export async function searchProducts(query, { limit = 8 } = {}) {
  const q = String(query || "").trim();
  if (!q) return { ok: false, message: "先输入商品名或商品链接。" };
  if (!configured()) return { ok: false, message: "查券功能还没配置好，暂时用不了。" };

  let idx;
  try {
    idx = await getIndex();
  } catch (e) {
    console.error("[promo] 索引不可用：", e.message);
    return { ok: false, message: "商品库暂时取不到，稍后再试。" };
  }

  // 1) 从输入里取 SKU：纯数字或商品链接
  let sku = "";
  if (/^\d{6,20}$/.test(q)) sku = q;
  else {
    const m = q.match(/(?:item\.(?:m\.)?jd\.com\/(?:product\/)?|3\.cn\/-?)(\d{6,20})/i);
    if (m) sku = m[1];
  }

  let hits = [];
  if (sku) {
    const hit = idx.bySku.get(sku);
    if (hit) hits = [hit];
    else {
      /*
       * 编号对不上，不代表商品不在池里。
       *
       * 实测教训（用户报的 bug）：同一款「合和泰蜂胶牙膏」，
       * 索引里记的编号是联盟接口返回的 spuid（14320933673），
       * 而 item.jd.com/67156343434.html 里是真实 SKU（67156343434）——
       * 同一款商品两个号。所以按编号精确查必然落空，按标题却查得到，
       * 出现「贴标题能用、贴链接不能用」这种荒唐结果。
       *
       * 修法：编号没命中时，先抓一次商品页拿到标题，再拿标题回索引里找同款。
       * 这样链接、标题、编号三种输入是等价的。
       */
      let matchedByTitle = [];
      const info = await fetchProductInfo(sku);
      if (info && info.title) {
        const tokens = info.title.toLowerCase().split(/[\s,，、+]+/).filter(Boolean);
        matchedByTitle = idx.items.filter((it) => {
          const t = it.title.toLowerCase();
          return tokens.length > 0 && tokens.every((tk) => t.includes(tk));
        });
      }

      if (matchedByTitle.length) {
        hits = matchedByTitle.slice(0, limit);
      } else {
        // 明确区分「不在可转链范围」和「查不到」，别让读者误以为是网络问题
        return {
          ok: false,
          notInPool: true,
          message: info
            ? "这件商品（" + info.title.slice(0, 20) + "）目前不在可转链范围内，京东联盟只开放了部分商品。"
            : "这款商品目前不在可转链范围内（京东联盟只开放了部分商品）。可以试试搜商品名，或换一款。",
        };
      }
    }
  } else {
    // 2) 关键词：分词后要求全部命中标题（顺序无关）
    const tokens = q.toLowerCase().split(/[\s,，、+]+/).filter(Boolean);
    hits = idx.items
      .filter((it) => {
        const t = it.title.toLowerCase();
        return tokens.every((tk) => t.includes(tk));
      })
      .slice(0, limit);
    if (!hits.length) {
      return {
        ok: true,
        items: [],
        message: "没找到匹配的商品，换个关键词试试（比如「羽绒服」「洗衣液」）。",
      };
    }
  }

  const items = hits.slice(0, limit).map((it) => ({
    sku: it.sku,
    title: it.title,
    image: it.image,
    price: it.price,
    couponPrice: it.couponPrice,
    coupon: it.coupon,
    shop: it.shop,
    sales30d: it.sales30d,
    // 点开时才真正调转链接口，省配额也更快出结果
    // 本站短链：/g/<code>，点开时由服务端现算联盟链接再 302 跳转
    go: "/g/" + skuToCode(it.sku),
  }));
  return { ok: true, items };
}

/** 按 SKU 取推广链接（点击时才算，不预先批量转链）。 */
export async function convertBySku(sku) {
  const key = String(sku || "").trim();
  if (!/^\d{6,20}$/.test(key)) return { ok: false, message: "商品编号无效。" };
  let idx;
  try {
    idx = await getIndex();
  } catch {
    return { ok: false, message: "商品库暂时取不到，稍后再试。" };
  }
  const it = idx.bySku.get(key);
  if (!it || !it.materialUrl) {
    return { ok: false, message: "这款商品不在可转链范围内。" };
  }
  const out = await convert({ platform: "jd", input: it.materialUrl });
  // 检索路径本来就知道 sku，短链编码直接算，不依赖商品页解析是否成功
  if (out.ok) out.code = skuToCode(key);
  return out;
}