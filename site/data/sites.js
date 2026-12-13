/**
 * 集站 Hub · 站点清单
 * ------------------------------------------------------------------
 * 定位：消除信息差，让每个人过上更有品质的生活。
 * 四大分类：赚小钱 / 省小钱 / 赚大钱 / 省大钱。
 *
 * 加站点：在对应分类的 sites 数组里加一条
 *   { name: "名称", url: "https://...", desc: "一句话说明", hot: true }
 * hot: true 的会出现在首页「推荐站点」。
 * ------------------------------------------------------------------
 */
window.SITES_DATA = {
  updatedAt: "2026-12-12",
  site: {
    name: "盛世普",
    domain: "shengsipu.com",
    icp: "粤ICP备2026182956号-1"
  },
  vision: "消除信息差，让每个人都能过上更有品质的生活",
  categories: [
    {
      id: "earn-small",
      name: "赚小钱",
      tagline: "副业 · 零散收入",
      desc: "用已有能力换现金流：接单、出闲置、内容变现。目标是先跑通一次完整收入闭环。",
      color: "#e0871e",
      sites: [
        { name: "闲鱼", url: "https://www.goofish.com", desc: "出闲置、接小单、做代拍", hot: true },
        { name: "猪八戒网", url: "https://www.zbj.com", desc: "设计开发写作外包接单", hot: true },
        { name: "一品威客", url: "https://www.epwk.com", desc: "任务大厅与技能接单" },
        { name: "程序员客栈", url: "https://www.proginn.com", desc: "程序员远程兼职" },
        { name: "猿急送", url: "https://www.yuanjisong.com", desc: "技术外包与兼职接单" },
        { name: "Upwork", url: "https://www.upwork.com", desc: "海外自由职业接单" },
        { name: "Fiverr", url: "https://www.fiverr.com", desc: "把技能拆成服务上架" },
        { name: "小红书创作中心", url: "https://creator.xiaohongshu.com", desc: "内容创作与商单" },
        { name: "抖音创作者中心", url: "https://creator.douyin.com", desc: "短视频变现与任务" },
        { name: "哔哩哔哩创作中心", url: "https://member.bilibili.com", desc: "视频激励与充电" },
        { name: "微信公众号", url: "https://mp.weixin.qq.com", desc: "写作、流量主与赞赏" },
        { name: "头条号", url: "https://mp.toutiao.com", desc: "图文创作收益" },
        { name: "淘宝联盟", url: "https://pub.alimama.com", desc: "推广商品赚佣金" },
        { name: "京东联盟", url: "https://union.jd.com", desc: "京东商品推广分佣" },
        { name: "生财有术", url: "https://www.shengcaiyoushu.com", desc: "副业案例与项目拆解" },
        { name: "创业邦", url: "https://www.cyzone.cn", desc: "小微创业与副业资讯" }
      ]
    },
    {
      id: "save-small",
      name: "省小钱",
      tagline: "返利 · 比价 · 优惠",
      desc: "同样的东西少付钱：购物返利、外卖红包、酒店比价。省下来的每一笔都是净收入。",
      color: "#12a594",
      sites: [
        { name: "什么值得买", url: "https://www.smzdm.com", desc: "好价爆料与优惠信息", hot: true },
        { name: "慢慢买", url: "https://www.manmanbuy.com", desc: "查历史价格，识别假促销", hot: true },
        { name: "购物党", url: "https://www.gwdang.com", desc: "全网比价与降价提醒" },
        { name: "返利网", url: "https://www.fanli.com", desc: "电商购物返利入口" },
        { name: "一淘", url: "https://www.etao.com", desc: "淘宝系返利与比价" },
        { name: "淘宝", url: "https://www.taobao.com", desc: "购物主站与店铺券" },
        { name: "京东", url: "https://www.jd.com", desc: "自营、秒杀与满减" },
        { name: "拼多多", url: "https://www.pinduoduo.com", desc: "低价团购与百亿补贴" },
        { name: "美团", url: "https://www.meituan.com", desc: "外卖红包、团购与到店券", hot: true },
        { name: "饿了么", url: "https://www.ele.me", desc: "外卖优惠与会员红包" },
        { name: "飞猪", url: "https://www.fliggy.com", desc: "酒店机票与旅行优惠" },
        { name: "携程", url: "https://www.ctrip.com", desc: "酒店比价与会员权益" },
        { name: "去哪儿", url: "https://www.qunar.com", desc: "机票酒店比价" },
        { name: "Booking 缤客", url: "https://www.booking.com", desc: "海外酒店比价与免费取消" },
        { name: "唯品会", url: "https://www.vip.com", desc: "品牌特卖折扣" },
        { name: "苏宁易购", url: "https://www.suning.com", desc: "家电数码促销" }
      ]
    },
    {
      id: "earn-big",
      name: "赚大钱",
      tagline: "长期理财 · 自我增值",
      desc: "把时间和钱放到会复利的地方：指数定投、资产配置、能立刻用上的技能。",
      color: "#2b6ef5",
      sites: [
        { name: "天天基金", url: "https://fund.eastmoney.com", desc: "基金净值、筛选与定投", hot: true },
        { name: "雪球", url: "https://xueqiu.com", desc: "投资交流与组合跟踪", hot: true },
        { name: "且慢", url: "https://qieman.com", desc: "长期配置与策略跟投" },
        { name: "蛋卷基金", url: "https://danjuanfunds.com", desc: "指数基金定投" },
        { name: "东方财富", url: "https://www.eastmoney.com", desc: "行情、研报与数据" },
        { name: "蚂蚁财富", url: "https://www.antfortune.com", desc: "理财、定投与资产视图" },
        { name: "华尔街见闻", url: "https://wallstreetcn.com", desc: "全球市场快讯" },
        { name: "财新网", url: "https://www.caixin.com", desc: "财经深度报道" },
        { name: "得到", url: "https://www.dedao.cn", desc: "通识与商业课程", hot: true },
        { name: "中国大学MOOC", url: "https://www.icourse163.org", desc: "高校免费课程" },
        { name: "Coursera", url: "https://www.coursera.org", desc: "海外名校课程与证书" },
        { name: "网易公开课", url: "https://open.163.com", desc: "名校公开课合集" },
        { name: "微信读书", url: "https://weread.qq.com", desc: "电子书与划线笔记" },
        { name: "混沌学园", url: "https://www.hundun.cn", desc: "商业思维与创新课程" },
        { name: "随手记", url: "https://www.sui.com", desc: "记账与预算管理" },
        { name: "挖财", url: "https://www.wacai.com", desc: "记账、资产与理财" }
      ]
    },
    {
      id: "save-big",
      name: "省大钱",
      tagline: "保险 · 风险兜底",
      desc: "一次大病或意外能吃掉多年积蓄。花小钱把大风险转移出去，是性价比最高的省钱。",
      color: "#8b5cf6",
      sites: [
        { name: "深蓝保", url: "https://www.shenlanbao.com", desc: "保险测评与投保避坑指南", hot: true },
        { name: "国家医保服务平台", url: "https://fuwu.nhsa.gov.cn", desc: "医保查询与异地就医备案", hot: true },
        { name: "慧择", url: "https://www.huize.com", desc: "互联网保险经纪与方案对比" },
        { name: "小雨伞", url: "https://www.xiaoyusan.com", desc: "定制保障方案与理赔协助" },
        { name: "蜗牛保险", url: "https://www.woniubaoxian.com", desc: "保险咨询与家庭规划" },
        { name: "众安保险", url: "https://www.zhongan.com", desc: "互联网保险产品" },
        { name: "平安保险", url: "https://www.pingan.com", desc: "综合保障与健康服务" },
        { name: "中国人寿", url: "https://www.chinalife.com.cn", desc: "寿险与健康险" },
        { name: "中国人保", url: "https://www.picc.com", desc: "车险、意外与健康险" },
        { name: "中国保险行业协会", url: "http://www.iachina.cn", desc: "条款查询与行业信息" },
        { name: "国家金融监督管理总局", url: "https://www.nfra.gov.cn", desc: "监管政策与消费风险提示" },
        { name: "支付宝", url: "https://www.alipay.com", desc: "蚂蚁保等保险选购入口" }
      ]
    }
  ]
};