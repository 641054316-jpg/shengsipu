/**
 * 盛世普 · 找优惠券页 · 平台入口数据
 * ------------------------------------------------------------------
 * 每个平台三个地址：
 *   go  —— 跳转地址（推广链接或平台首页），点图标时用它
 *   app —— App URL Scheme，先尝试唤起 App
 *   m   —— 移动站地址，唤起失败后的兜底
 *
 * 已有推广链接的三个平台（京东 / 淘宝 / 唯品会）：
 *   go 填推广短链，点图标直接进你的推广页；唤起 App 仍走 app -> m 兜底。
 *   注意：这三条短链指向具体商品或活动，不是平台通用首页。
 *
 * 其余平台暂无推广链接，go 留空，点击走 app -> m。
 *
 * 关于 app scheme：
 *   各平台公开的唤起协议，**未经真机逐个验证**。某个平台若不生效，
 *   把该条的 app 置空即可，点击会直接走 go 或 m。
 * ------------------------------------------------------------------
 */
window.COUPON_PLATFORMS = {
  updatedAt: "2026-12-18",
  platforms: [
    {
      name: "京东",
      icon: "assets/img/platforms/jd.ico",
      go: "https://union-click.jd.com/jdc?e=618%7Cpc%7C&p=JF8BAPEJK1olXDYDZBoCUBVIMzZNXhpXVhgcDwYCXhxDXHBTTkRHA1ocDBsJVEVTbT9aXjVUUUJdDAACFBtFRjdPQx5dSkJdDAACZgpHVTtmQw4ZXgYGUlltfkxvQDVXXy91CFpZLQAfDixxXGd7a1cZbQcyVl9eCU8WAWcKK2sVXjZJOl9tCkkRBGsLGloRbQYEXFhZAEMWC2YKGV8lWgYLZFpdAE8SBm0IHEcSVQYKVV9tOHsUM2gIEk8TL0dQQFgvOHsUA18LK2sXXAcGXW5t1sana2xxXi5lXlZ-AyANcx1EW7GFq0ppKgQAXF9MOHsnM244",
      app: "openapp.jdmobile://",
      m: "https://m.jd.com"
    },
    {
      name: "淘宝",
      icon: "assets/img/platforms/taobao.png",
      go: "https://s.click.taobao.com/HIk7gig",
      app: "taobao://",
      m: "https://m.taobao.com"
    },
    {
      name: "拼多多",
      icon: "assets/img/platforms/pdd.png",
      go: "https://p.pinduoduo.com/lvBkdRfM?sc=EFAC",
      app: "pinduoduo://",
      m: "https://mobile.yangkeduo.com"
    },
    {
      name: "美团",
      icon: "assets/img/platforms/meituan.ico",
      go: "https://dpurl.cn/NwPBzs6z",
      app: "imeituan://",
      m: "https://m.meituan.com"
    },
    {
      name: "饿了么",
      icon: "assets/img/platforms/eleme.png",
      go: "",
      app: "eleme://",
      m: "https://m.ele.me"
    },
    {
      name: "携程",
      icon: "assets/img/platforms/ctrip.png",
      go: "",
      app: "ctrip://",
      m: "https://m.ctrip.com"
    },
    {
      name: "唯品会",
      icon: "assets/img/platforms/vip.jpg",
      go: "https://t.vip.com/073tvj",
      app: "vipshop://",
      m: "https://m.vip.com"
    },
    {
      name: "苏宁易购",
      icon: "assets/img/platforms/suning.ico",
      go: "",
      app: "suning://",
      m: "https://m.suning.com"
    }
  ],
  // 转换器（输入商品 → 出图/标题/券/推广链接）是否对读者开放。
  // 走服务端 /api/promo/search（自建索引），不需要 sceneId=2 权限。
  // 注意覆盖范围：只能查京东联盟开放的那批商品（约六百多款），
  // 不在范围内的商品会如实提示「不在可转链范围」。
  converterEnabled: true,
  // 转换器支持的平台。ready=false 的在下拉里置灰，标注「即将支持」
  converters: [
    { id: "jd",     name: "京东",   ready: true },
    // 淘宝：2026-12-24 先关闭。口令/短链接口能用，但只接受带 e= 令牌的
    // 联盟链接（淘宝联盟 App 分享的 m.tb.cn）；读者从淘宝 App 复制的普通
    // 分享链接（e.tb.cn）转不了（需要 item.convert 权限，目前 code=11）。
    // 等那个权限通了再把 ready 改回 true，后端 api/taobao.mjs 已就绪。
    { id: "taobao", name: "淘宝",   ready: true },
    // 美团：没有商品转换接口，形态是「活动列表」（banner 图 + 复制口令），
    // 数据在 data/meituan-activities.js，选中该 tab 时不显示输入框。
    { id: "meituan", name: "美团",  ready: true },
    { id: "pdd",    name: "拼多多", ready: false },
    { id: "vip",    name: "唯品会", ready: false }
  ]
};