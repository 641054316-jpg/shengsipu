/**
 * 盛世普 · 美团活动列表
 * ------------------------------------------------------------------
 * 美团不走「输入商品查优惠」的转换框，而是一组活动：
 * 每张卡片 = 活动 banner 图 + 复制口令。点图片和点按钮都是复制口令。
 *
 * banner 图来源：~/Desktop/美团/ 的活动中心截图，按卡片坐标裁出。
 * 裁到「标题行之前」，所以图里保留活动自带的营销文字，
 * 而红色的「商品归因 X% / 立即推广 / 有效期」都在标题下方，不入图。
 * 重新裁切脚本见会话记录，改图时别把归因行带进来。
 *
 * token 是完整口令，原样复制给读者（含 💰❤️👉 等符号，改动会导致美团解不开）。
 * link 只是留档，页面不用它跳转。
 * ------------------------------------------------------------------
 */
window.MEITUAN_ACTIVITIES = {
  updatedAt: "2026-12-24",
  items: [
    {
      name: "美团外卖节",
      desc: "点我领取大额红包",
      image: "assets/img/meituan/meituan-waimai-jie.jpg",
      expiry: "2025.12.23-2027.12.31",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰xkODBhNmE1YjI💰",
      link: "http://dpurl.cn/PmQ7YeAz"
    },
    {
      name: "吃喝玩乐 每日福利",
      desc: "内部优惠3折起，每周五还可抢大额神券",
      image: "assets/img/meituan/meituan-mei-ri-fu-li.jpg",
      expiry: "2026.02.23-2027.03.31",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰0uMzk4NTZkMDI💰",
      link: "http://dpurl.cn/bX8O8KFz"
    },
    {
      name: "红包天天领综合会场",
      desc: "天天领闪购品类红包！",
      image: "assets/img/meituan/meituan-hong-bao-zonghe.jpg",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰1dMGE4OTdlMzY💰",
      link: "http://dpurl.cn/4iUXee3z"
    },
    {
      name: "大牌饮品商品券会场",
      desc: "天天好品味蕾不重样，大牌外卖省到爆！",
      image: "assets/img/meituan/meituan-da-pin-yinpin.jpg",
      expiry: "2026.03.06-2028.04.30",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰1mNWJkZDI4NGQ💰",
      link: "http://dpurl.cn/5nNqPnez"
    },
    {
      name: "甄选好店 优惠专享",
      desc: "专享甄选好店大额红包",
      image: "assets/img/meituan/meituan-zhen-xuan-hao-dian.jpg",
      expiry: "2026.04.11-2026.12.31",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰1wYjMwMmRlMzc💰",
      link: "http://dpurl.cn/gE3iEcoz"
    },
    {
      name: "买药享好价",
      desc: "秋冬流感季，买药更舒心",
      image: "assets/img/meituan/meituan-mai-yao-hao-jia.jpg",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰22NDBlMjhkOTg💰",
      link: "http://dpurl.cn/Dvc3wKVz"
    },
    {
      name: "鲜花专场",
      desc: "领闪购鲜花大额券！抽黄金好礼！",
      image: "assets/img/meituan/meituan-xian-hua.jpg",
      expiry: "2026.08.20-2026.12.31",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰2dMzFiYjc1MzI💰",
      link: "http://dpurl.cn/0RKrvk1z"
    },
    {
      name: "美妆综合会场",
      desc: "来闪购美妆领话梅、妍丽等大额好券！",
      image: "assets/img/meituan/meituan-mei-zhuang.jpg",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰2mNmU1MjM0MTM💰",
      link: "http://dpurl.cn/Ctu1asaz"
    },
    {
      name: "名创优品专场",
      desc: "神券满109-45元，叠加商品券99-25元，至高减70元",
      image: "assets/img/meituan/meituan-miniso.jpg",
      expiry: "2026.03.09-2026.12.31",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰2tYjY4MTJlM2Q💰",
      link: "http://dpurl.cn/H31O4tqz"
    },
    {
      name: "神价频道页",
      desc: "最高享5元无门槛神价频道红包！",
      image: "assets/img/meituan/meituan-shen-jia.jpg",
      expiry: "2026.08.25-2027.01.31",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰33YzViZDczODU💰",
      link: ""
    },
    {
      name: "超市便利店专场",
      desc: "领满49减12元、满59减30元！",
      image: "assets/img/meituan/meituan-chao-shi.jpg",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰3bMjMyYjFhYWE💰",
      link: "http://dpurl.cn/koOWEelz"
    },
    {
      name: "大额出行券包等你来拿",
      desc: "最高抽50元机票券",
      image: "assets/img/meituan/meituan-chuxing-quanbao.jpg",
      expiry: "2026.11.01-2028.12.31",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰3qN2I2ZTYyMDU💰",
      link: "http://dpurl.cn/rkwKEcwz"
    },
    {
      name: "低价购票，畅快启程",
      desc: "最高可领100元福利券包",
      image: "assets/img/meituan/meituan-goupiao.jpg",
      expiry: "2026.11.01-2028.12.31",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰41N2Y0M2MwMzM💰",
      link: "http://dpurl.cn/cDV0bEzz"
    },
    {
      name: "滑雪温泉",
      desc: "冬季滑雪温泉，超值应季精选",
      image: "assets/img/meituan/meituan-huaxue-wenquan.jpg",
      expiry: "2026.02.28-2026.12.31",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰4hNWY1MmU2Yzg💰",
      link: "http://dpurl.cn/4RR9US3z"
    },
    {
      name: "119元起全国酒店",
      desc: "酒店最高立减200元",
      image: "assets/img/meituan/meituan-jiudian-119.jpg",
      expiry: "2026.01.01-2026.12.31",
      token: "1来美团，吃得更好，生活更好❤️复制整条信息，打开👉美团👈 http:/💰4vNTNjNGMyMjQ💰",
      link: "http://dpurl.cn/7C3cmENz"
    }
  ]
};