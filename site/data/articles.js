/**
 * 集站 Hub · 省小钱攻略文章
 * ------------------------------------------------------------------
 * 每篇对应一个平台的「官方」返利 / 省钱通道：是什么、怎么省、怎么操作、怎么避坑。
 * 风格仿照小红书 / 公众号热门文章改写，配图复用 assets/img/ 图库。
 *
 * 正文来源是 bodyHtml（超文本），不要手改生成后的 /a/<id>.html。
 * 版式：p / h3 / ul / div.steps / div.atip / div.awarn / div.aquote。
 * 还可放 img（站内 / 路径或 https）、video（mp4/webm）、链接、div.token 口令块。见 docs/content-roadmap.md。
 * 改完运行：node tools/normalize-articles.mjs && node tools/validate-data.mjs && node tools/gen-static.mjs
 * links: 文末「官方入口」，url 会在新窗口打开。
 * ------------------------------------------------------------------
 */
window.ARTICLES_DATA = {
  updatedAt: "2026-12-11",
  articles: [
    {
      id: "yitao",
      cat: "省小钱",
      cover: "assets/img/cover-shopping.svg",
      date: "12-11",
      read: "3 分钟",
      tags: ["淘宝", "官方返利", "新手必看"],
      title: "🛒 淘宝官方返利 App：一淘，下单前多走一步",
      excerpt: "同一件商品，从一淘跳过去下单可能白拿一笔返利。这是阿里自家的 App，很多人却一直没用过。",
      links: [
        { name: "一淘官网 / App 下载", url: "https://www.etao.com" }
      ],
      bodyHtml: `<p>先说结论：淘宝天猫的东西，下单前从「一淘」走一遍，是零成本的官方省钱动作。它不是第三方返利网站，是阿里自己出的 App，返利由平台直接结算。</p><h3>它到底能省多少</h3><ul><li>大部分淘宝、天猫商品都覆盖，日用品比例低一些，家电数码大件更明显</li><li>返利按笔结算，确认收货后到账，攒够就能提现</li><li>大促期间（618、双11）比例通常会往上走一档</li></ul><h3>手把手操作路径</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">应用商店下载「一淘」，用淘宝账号直接登录</span></div><div class="step"><span class="step__no">2</span><span class="step__text">在一淘里搜商品名；或者你在淘宝看好了，点「分享 → 复制链接」，再粘到一淘搜索框</span></div><div class="step"><span class="step__no">3</span><span class="step__text">点「去购买」，会跳回淘宝下单，价格和你直接买完全一样</span></div><div class="step"><span class="step__no">4</span><span class="step__text">确认收货后返利到账，在「我的」里看明细、提现</span></div></div><div class="atip">💡 正确的省钱顺序：先在比价工具查历史价，确认是「真降价」，再用一淘走返利下单，两步叠加。</div><div class="awarn">⚠️ 不是每件商品都有返利，以一淘页面显示为准；下单之后尽量不要改地址、改规格，改动可能导致返利失效。</div><div class="aquote">省钱的顺序永远是：先想清楚要不要买，再想怎么便宜地买。</div>`
    },
    {
      id: "taojinbi",
      cat: "省小钱",
      cover: "assets/img/cover-vip.svg",
      date: "12-11",
      read: "3 分钟",
      tags: ["淘宝", "积分抵扣"],
      title: "🪙 淘金币+天猫积分：淘系自带的抵扣，别让它过期",
      excerpt: "下单页那个「淘金币抵 X%」不是摆设。签到、做任务攒一年，大促时能抵出一顿外卖钱。",
      bodyHtml: `<p>淘宝体系里其实藏着好几种官方「钱」，全都免费拿，只是入口比较深，多数人攒了不用、放着过期。</p><h3>三个最实用的官方抵扣</h3><ul><li>淘金币：签到、做任务、购物都能攒，结算页勾选「淘金币抵扣」直接当钱花</li><li>天猫积分：购物自动返，可以在积分频道兑换店铺券和红包</li><li>芭芭农场：官方种树玩法，免费浇水施肥，成熟后换平台红包</li></ul><h3>怎么把它们用起来</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">打开淘宝 →「我的淘宝」→ 找到「淘金币」和「会员中心」</span></div><div class="step"><span class="step__no">2</span><span class="step__text">每天顺手签个到，把一金币任务做完（一分钟以内）</span></div><div class="step"><span class="step__no">3</span><span class="step__text">大促前一周开始种芭芭农场，赶在 618 / 双11 前成熟</span></div><div class="step"><span class="step__no">4</span><span class="step__text">下单时在结算页勾选所有可用的抵扣项，再看到手价</span></div></div><div class="atip">💡 芭芭农场虽然费一点时间，但它是官方活动，大促前种出来的红包经常十几块，性价比很高。</div><div class="awarn">⚠️ 抵扣比例通常很小，别为了「用掉积分」去凑单买不需要的东西，那就本末倒置了。</div><div class="aquote">官方给的零钱也是钱，攒一年的签到，够大促时抵一顿外卖。</div>`
    },
    {
      id: "vip88",
      cat: "省小钱",
      cover: "assets/img/cover-vip.svg",
      date: "12-10",
      read: "4 分钟",
      tags: ["88VIP", "会员权益", "值不值"],
      title: "👑 88VIP 到底值不值：先算权益，再决定下单",
      excerpt: "不是所有人都该开，但符合三个条件的人，88VIP 是少数能「回本」的付费会员。",
      bodyHtml: `<p>88VIP 常被当成「付费会员」，更准确地说它是把阿里系的权益打包卖：淘宝 95 折、优酷年卡、饿了么红包、网盘会员捆在一起。</p><h3>三类人基本稳赚</h3><ul><li>淘宝天猫年消费 2 万以上：95 折一年省回票价轻轻松松</li><li>每周都点饿了么：每月红包券包叠上去就回本</li><li>本来就要买优酷 / 网盘会员：等于购物折扣白送</li></ul><h3>开通前先做一件事</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">打开淘宝 →「我的淘宝」→ 88VIP 入口</span></div><div class="step"><span class="step__no">2</span><span class="step__text">看页面里的「预估年省」，那是官方按你消费习惯算的</span></div><div class="step"><span class="step__no">3</span><span class="step__text">预估年省远大于 88 元（或 888 元）就开，接近或低于就先不开</span></div><div class="step"><span class="step__no">4</span><span class="step__text">记得用淘气值：1000 分以上只要 88 元/年，普通用户 888 元/年</span></div></div><div class="atip">💡 把 95 折用在单价高的大件上最划算：家电、数码、母婴车椅这类，一单就能省几十到几百。</div><div class="awarn">⚠️ 88 元档需要淘气值 1000+，买买买、写评价、签到的账号很容易达到；差一点的先养几周再说。</div><div class="aquote">会员买不买，不看别人晒单，看自己的「预估年省」。</div>`
    },
    {
      id: "jd-union",
      cat: "省小钱",
      cover: "assets/img/cover-cashback.svg",
      date: "12-10",
      read: "4 分钟",
      tags: ["京东", "官方返利", "大件"],
      title: "💰 京东联盟：京东自家的返利通道，买大件必看",
      excerpt: "京东的返利不在京东 App 里，藏在「京东联盟」。买家电数码之前走一遍，大促时差距更明显。",
      links: [
        { name: "京东联盟官网", url: "https://union.jd.com" }
      ],
      bodyHtml: `<p>京东联盟是京东官方的推广平台，本质是「你帮京东卖货，京东给你佣金」。自己买自己的链接，就是自购返利，完全合规的官方玩法。</p><h3>适合买什么</h3><ul><li>家电、3C 数码这类大件最值得走一遍，佣金常见在百分之一到百分之几之间</li><li>大促期间（618、双11、品牌日）比例通常会临时上调</li><li>日用品百货也有，但金额小，顺手挂一下就行</li></ul><h3>操作路径</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">微信搜「京东联盟」小程序，或电脑访问 union.jd.com，注册（普通账号即可）</span></div><div class="step"><span class="step__no">2</span><span class="step__text">在联盟里搜你要买的商品，点「推广」生成链接</span></div><div class="step"><span class="step__no">3</span><span class="step__text">自己点这个链接进京东下单付款</span></div><div class="step"><span class="step__no">4</span><span class="step__text">确认收货、过了退货期后，佣金到账，可以提现</span></div></div><div class="atip">💡 买大件按这个顺序叠：领 PLUS 券 → 看以旧换新补贴 → 走联盟返利下单，三层下来常能省出几百。</div><div class="awarn">⚠️ 下单之后尽量不要退换货，佣金会跟着取消；部分自营爆款佣金极低甚至没有，以联盟页面显示为准。</div><div class="aquote">大件的省钱逻辑：官方渠道一层一层挂满，再去下单。</div>`
    },
    {
      id: "jd-beans",
      cat: "省小钱",
      cover: "assets/img/cover-grid.svg",
      date: "12-09",
      read: "3 分钟",
      tags: ["京东", "京豆", "PLUS"],
      title: "🫘 京豆+PLUS：京东官方省钱双件套",
      excerpt: "京豆 1000 = 10 元，下单直接抵扣。但大部分人的京豆都在账户里躺着，攒到过期。",
      bodyHtml: `<p>京东体系里的省钱，核心就两样：京豆（当钱花的积分）和 PLUS 会员（券包+运费券）。都是官方的，问题只在于你会不会用。</p><h3>京豆从哪来</h3><ul><li>购物返豆：下单评价后到账，是最主要的来源</li><li>每日签到、答题、浏览任务：小几百地攒</li><li>会员日活动：PLUS 用户经常有翻倍</li></ul><h3>把它们变成钱</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">京东 App →「我的」→ 京豆 / PLUS 俱乐部</span></div><div class="step"><span class="step__no">2</span><span class="step__text">每天签到 10 秒钟，顺手做掉答题任务</span></div><div class="step"><span class="step__no">3</span><span class="step__text">下单时在结算页勾「京豆抵扣」，1000 京豆直接抵 10 元</span></div><div class="step"><span class="step__no">4</span><span class="step__text">年底前去「明细」页看一眼有效期，快过期的集中用掉</span></div></div><div class="atip">💡 PLUS 的运费券别浪费：不包邮的第三方小店，用运费券下单经常比「包邮价」还便宜。</div><div class="awarn">⚠️ 京豆抵扣一般最多抵商品价的一半以内，且部分特殊商品不支持，以下单页实际展示为准。</div><div class="aquote">积分类的东西只有两条规则：攒的时候顺手，用的时候及时。</div>`
    },
    {
      id: "ddb",
      cat: "省小钱",
      cover: "assets/img/cover-coupon.svg",
      date: "12-09",
      read: "3 分钟",
      tags: ["拼多多", "官方返利"],
      title: "🎟️ 多多进宝：拼多多官方返利，日用品比例更高",
      excerpt: "拼多多也有官方返利通道，叫「多多进宝」。买纸巾、日百这类标品，佣金比例常常比淘系还高。",
      bodyHtml: `<p>多多进宝是拼多多官方的推广平台，逻辑和京东联盟一样：生成自己的推广链接，自购也能拿佣金，提现到微信。</p><h3>什么时候用它最划算</h3><ul><li>纸巾、垃圾袋、收纳这类标品日百，佣金比例常见比淘系高一截</li><li>想长期回购的东西，第一次下单前挂上链接，之后复购也走它</li><li>大促和「百亿补贴」叠佣金，价格更有一看</li></ul><h3>操作路径</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">微信小程序搜「多多进宝」，注册登录</span></div><div class="step"><span class="step__no">2</span><span class="step__text">搜商品名，选销量高、店铺分高的那个</span></div><div class="step"><span class="step__no">3</span><span class="step__text">点「推广」生成链接，自己点开下单</span></div><div class="step"><span class="step__no">4</span><span class="step__text">确认收货后佣金到账，直接提现到微信</span></div></div><div class="atip">💡 先确认「真低价」再谈返利：拼多多价格波动大，用比价工具看一眼历史价，别被「先涨后降」套路。</div><div class="awarn">⚠️ 佣金一般是确认收货后延迟几天结算；下单后退货，佣金自动取消。</div><div class="aquote">标品看全网底价，非标品看店铺分和评价。</div>`
    },
    {
      id: "vipshop",
      cat: "省小钱",
      cover: "assets/img/cover-shopping.svg",
      date: "12-08",
      read: "3 分钟",
      tags: ["唯品会", "特卖", "SVIP"],
      title: "🏷️ 唯品会省钱法：特卖日历+SVIP 折上折",
      excerpt: "唯品会省钱的核心不是返利，是知道「哪天什么品类全场低折」。看懂特卖节奏，大牌也能折上加折。",
      links: [
        { name: "唯品会", url: "https://www.vip.com" }
      ],
      bodyHtml: `<p>唯品会的模式是品牌特卖：品牌方拿库存来做活动，每天上新的品类不一样。所以「什么时候买」比「买什么」更影响到手价。</p><h3>三个官方省钱抓手</h3><ul><li>特卖日历：每天不同品类上新，看准节奏再买</li><li>SVIP：免邮 + 部分商品折上 9.5 折，常买家居日用很快回本</li><li>自营退货上门取件：试错成本低，不合适就退</li></ul><h3>怎么蹲到好价</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">首页点「品牌特卖」，看今天和本周的品类排期</span></div><div class="step"><span class="step__no">2</span><span class="step__text">想要的先加购，记下开抢时间（一般上午 10 点、晚上 8 点上新）</span></div><div class="step"><span class="step__no">3</span><span class="step__text">开抢前 5 分钟进页面，热门尺码手慢无</span></div><div class="step"><span class="step__no">4</span><span class="step__text">结算时叠 SVIP 折上折和平台券，才是最终到手价</span></div></div><div class="atip">💡 大牌护肤、童装、家居服在唯品会上活动的频率，常常比品牌旗舰店还高，这几个品类优先看它。</div><div class="awarn">⚠️ 断码是常态，看到合适尺码别犹豫；「折上折」必须叠在特卖价上才是底价，单看折扣数字会误判。</div><div class="aquote">特卖平台买的是节奏：知道哪天上什么，比会挑更重要。</div>`
    },
    {
      id: "suning",
      cat: "省小钱",
      cover: "assets/img/cover-grid.svg",
      date: "12-08",
      read: "3 分钟",
      tags: ["苏宁易购", "大家电", "官方返利"],
      title: "🧺 苏宁推客：换家电前，先挂上官方返利",
      excerpt: "换冰箱空调这种大件，苏宁的官方「推客」返利 + 以旧换新补贴，是很多人不知道的叠加项。",
      links: [
        { name: "苏宁易购", url: "https://www.suning.com" }
      ],
      bodyHtml: `<p>苏宁推客是苏宁易购官方的分销玩法：注册成为推客，分享商品链接，别人买你拿佣金——自己买自己挂的链接，等于自购返利。</p><h3>为什么家电适合走它</h3><ul><li>大家电客单价高，哪怕比例只有几个点，一台冰箱也能省出小几百</li><li>苏宁线下门店资源多，安装售后是强项</li><li>可以和「以旧换新」补贴叠加，旧机折价另算</li></ul><h3>操作路径</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">苏宁易购 App 里搜「推客」，或用微信小程序注册</span></div><div class="step"><span class="step__no">2</span><span class="step__text">搜你要买的型号，生成自己的分享链接</span></div><div class="step"><span class="step__no">3</span><span class="step__text">自己点链接下单（先确认商品支持推客佣金）</span></div><div class="step"><span class="step__no">4</span><span class="step__text">确认收货后佣金到账</span></div></div><div class="atip">💡 算总账的顺序：以旧换新补贴 → 推客佣金 → 店铺券和满减，三层都叠上再跟其他平台比一次。</div><div class="awarn">⚠️ 大家电的「包安装」范围要看清：辅材费、高空作业费常常另算，下单前问清安装收费标准。</div><div class="aquote">大件省钱不靠手速，靠把官方渠道一层层挂满再下单。</div>`
    },
    {
      id: "meituan",
      cat: "省小钱",
      cover: "assets/img/cover-food.svg",
      date: "12-07",
      read: "3 分钟",
      tags: ["美团", "到店券", "官方社群"],
      title: "🍜 美团圈圈：官方省钱社群，到店先买券",
      excerpt: "「美团圈圈」是美团官方的省钱分享平台，本地餐饮、酒店、丽人常常有群内专属价。",
      links: [
        { name: "美团", url: "https://www.meituan.com" }
      ],
      bodyHtml: `<p>美团圈圈可以理解为美团官方的「本地好价社群」：由官方组织达人分享本地团购，价格通常比直接到店买单便宜一截。</p><h3>里面都卖什么</h3><ul><li>餐饮代金券：满减券、套餐券，常见 5-8 折区间</li><li>酒店和民宿：本地周边游常出现低价房</li><li>丽人、健身、亲子体验：新店开业价居多</li></ul><h3>怎么用起来</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">微信搜「美团圈圈」小程序，授权定位到你的城市</span></div><div class="step"><span class="step__no">2</span><span class="step__text">每天刷「今日爆品」，看到常去的店就先囤券</span></div><div class="step"><span class="step__no">3</span><span class="step__text">进本地的圈圈社群，群内 sometimes 有专属加码价</span></div><div class="step"><span class="step__no">4</span><span class="step__text">到店消费前，先在圈圈搜一遍这家店有没有券</span></div></div><div class="atip">💡 养成「到店先查券」的习惯：买单之前花 30 秒搜一下店名，有券就是白捡的折扣。</div><div class="awarn">⚠️ 团购券有有效期，且多数「不可与其他优惠同享」，买单前问清楚服务员怎么结账最划算。</div><div class="aquote">本地消费的省钱密码就一句话：先买券，再进门。</div>`
    },
    {
      id: "eleme",
      cat: "省小钱",
      cover: "assets/img/cover-food.svg",
      date: "12-07",
      read: "3 分钟",
      tags: ["饿了么", "外卖", "红包"],
      title: "🛵 饿了么外卖省钱：吃货豆+签到+神券包",
      excerpt: "外卖想省钱，靠的不是到处找群，是把饿了么自家的三件套用满：吃货豆、连续签到、神券包。",
      links: [
        { name: "饿了么", url: "https://www.ele.me" }
      ],
      bodyHtml: `<p>点外卖最大的误区是「每单都想省最多」。正确的做法是把官方的长效优惠攒起来，让每一单都低一点，而不是为一两单折腾半天。</p><h3>官方三件套</h3><ul><li>吃货豆：消费和签到攒豆，兑换无门槛红包</li><li>连续签到：坚持 7 天以上常有较大额的券</li><li>神券包：付费券包，一周点 3 次以上才值得买</li></ul><h3>每单的正确姿势</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">打开饿了么 →「我的」→ 吃货豆 / 签到，先签到</span></div><div class="step"><span class="step__no">2</span><span class="step__text">领店铺「满减」和平台「红包」，能领的全领</span></div><div class="step"><span class="step__no">3</span><span class="step__text">下单页勾吃货豆兑换的红包</span></div><div class="step"><span class="step__no">4</span><span class="step__text">支付前看「到手价」，和满减叠加后才是真优惠</span></div></div><div class="atip">💡 错峰点外卖：高峰期配送费会涨，提前或推迟半小时，配送费可能就省下来一块多。</div><div class="awarn">⚠️ 神券包不是人人都划算：先看自己上周点了几单，频次低就别续费。</div><div class="aquote">外卖省钱靠习惯，不靠玄学：签到、领券、看到手价，三步走完再付款。</div>`
    },
    {
      id: "ctrip",
      cat: "省小钱",
      cover: "assets/img/cover-travel.svg",
      date: "12-06",
      read: "4 分钟",
      tags: ["携程", "酒店", "官方返利"],
      title: "🏨 携程联盟：同一间房，为什么有人便宜几十",
      excerpt: "订酒店前多走一步：把酒店名丢进「携程联盟」小程序，同一间房可能直接便宜几十块。",
      bodyHtml: `<p>携程联盟是携程官方的分销渠道：酒店给联盟渠道留了佣金，通过联盟链接下单，佣金的一部分变成你的实付优惠。</p><h3>适合的场景</h3><ul><li>出差、旅行订酒店，连锁和高星酒店覆盖都不错</li><li>酒店佣金比例常见从几个点起步，高星酒店一晚能省上百</li><li>部分产品支持「先住后付」，行程变动灵活一些</li></ul><h3>操作路径</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">微信小程序搜「携程联盟」，注册登录</span></div><div class="step"><span class="step__no">2</span><span class="step__text">搜目的地或具体酒店名，比对你平时用的入口</span></div><div class="step"><span class="step__no">3</span><span class="step__text">看「预估佣金」那一栏，把它当潜在本价差</span></div><div class="step"><span class="step__no">4</span><span class="step__text">通过联盟链接下单，入住结束后优惠结算</span></div></div><div class="atip">💡 订之前固定做三件事：联盟查一次、官方 App 比一次、酒店直接打电话问一次，三家比完再下手。</div><div class="awarn">⚠️ 联盟渠道的特惠房可能「不可取消」或「不含早」，下单前把取消政策和早餐条款看清楚。</div><div class="aquote">机票看比价，酒店走联盟，各走各的官方路。</div>`
    },
    {
      id: "fliggy",
      cat: "省小钱",
      cover: "assets/img/cover-travel.svg",
      date: "12-06",
      read: "3 分钟",
      tags: ["飞猪", "信用住", "囤酒店"],
      title: "🐫 飞猪信用住：免押金+囤酒店套餐的省钱路",
      excerpt: "阿里系订酒店还有一条路：飞猪的「信用住」免押金，加上大促囤套餐，旺季能省一大截。",
      bodyHtml: `<p>飞猪的两个官方省钱点：一是信用住（芝麻信用免押金、离店免查房），二是大促时的酒店套餐预售，价格常常是旺季现订的七折上下。</p><h3>信用住怎么用</h3><ul><li>飞猪下单时选「信用住」，免押金入住</li><li>离店免查房，直接走人，费用自动结算</li><li>F2、F3 会员还有延迟退房、房型升级等权益</li></ul><h3>囤套餐的正确姿势</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">双11、618 前把自己明年想去的城市列出来</span></div><div class="step"><span class="step__no">2</span><span class="step__text">在飞猪搜「城市 + 酒店套餐」，重点看有效期和适用日期</span></div><div class="step"><span class="step__no">3</span><span class="step__text">确认「节假日是否要加价」「周末是否适用」再囤</span></div><div class="step"><span class="step__no">4</span><span class="step__text">囤完设个提醒，别放到过期</span></div></div><div class="atip">💡 囤套餐最划算的是度假型酒店：一晚房+双早+SPA/晚餐的组合价，比现场单订便宜很多。</div><div class="awarn">⚠️ 酒店套餐的「不可退款」条款要特别注意，行程不确定就买可退的，别为了差价赌行程。</div><div class="aquote">旅行省钱的核心是提前量：旺季的房，淡季订。</div>`
    },
    {
      id: "tongcheng",
      cat: "省小钱",
      cover: "assets/img/cover-train.svg",
      date: "12-05",
      read: "3 分钟",
      tags: ["同程", "去哪儿", "火车票"],
      title: "🚄 同程&去哪儿：黑鲸会员与火车票立减",
      excerpt: "同程的「黑鲸会员」打包了酒店券、打车券和火车票立减；常出行的人先算一笔账再决定开不开。",
      bodyHtml: `<p>同程系有两个官方抓手：黑鲸会员（每月一小笔钱换一堆出行券）和去哪儿的机票比价。适合通勤和常出差的人。</p><h3>黑鲸会员里有什么</h3><ul><li>火车票立减券：高铁动车订单直接减</li><li>酒店券 + 打车券：同程系渠道通用</li><li>部分档位还有影音会员等附加权益</li></ul><h3>怎么判断值不值</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">同程旅行 App →「我的」→ 黑鲸会员，看当前档位价格</span></div><div class="step"><span class="step__no">2</span><span class="step__text">数一下自己上个月的出行次数（火车+酒店+打车）</span></div><div class="step"><span class="step__no">3</span><span class="step__text">把券面额加起来，和月费比一下</span></div><div class="step"><span class="step__no">4</span><span class="step__text">每月用得上两次以上再开，用不上就先不开</span></div></div><div class="atip">💡 抢高铁票时，官方 12306 候补和同程候补可以同时挂着，哪个先出用哪个，另一边记得取消。</div><div class="awarn">⚠️ 会员默认自动续费，手机里设个每月提醒，不用就及时关，别为闲置会员续费。</div><div class="aquote">付费会员只有一种买法：先算自己用不用得完，再看价格。</div>`
    },
    {
      id: "rail12306",
      cat: "省小钱",
      cover: "assets/img/cover-train.svg",
      date: "12-05",
      read: "3 分钟",
      tags: ["12306", "铁路积分", "免费车票"],
      title: "🎫 12306 铁路积分：官方白送的车票钱",
      excerpt: "12306 注册就自动是铁路会员，每张票都在攒积分，1 万分能换 100 元车票，很多人攒着攒着就过期了。",
      bodyHtml: `<p>这是最低调的官方羊毛：不花一分钱，只要坐火车就在攒。问题只有一个——积分会过期，而大多数人从来没去激活会员。</p><h3>规则一分钟看懂</h3><ul><li>乘车后按票价攒积分（大约 1 元 = 5 积分，以官方规则为准）</li><li>满 1 万分起兑，1 万分换 100 元以内的车票</li><li>积分按滚动周期清零，过期就白攒</li></ul><h3>三步激活开始攒</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">打开 12306 App →「铁路会员」→ 免费激活</span></div><div class="step"><span class="step__no">2</span><span class="step__text">以后买票、坐车自动累积，App 里能看到余额</span></div><div class="step"><span class="step__no">3</span><span class="step__text">买票时筛选「积分兑换」车次，用积分直接抵车票</span></div></div><div class="atip">💡 家人之间可以把常用乘车人设为「受让人」，一家人的积分集中给最常坐车的人用。</div><div class="awarn">⚠️ 不是所有车次都开放积分兑换，热门时段座位有限；年底前记得查一次余额，别让积分悄悄清零。</div><div class="aquote">白给的钱也要主动伸手拿：激活会员，是薅铁路积分的第一步。</div>`
    },
    {
      id: "taxi",
      cat: "省小钱",
      cover: "assets/img/cover-taxi.svg",
      date: "12-04",
      read: "3 分钟",
      tags: ["打车", "滴滴", "高德"],
      title: "🚕 滴滴&高德：官方券包，通勤一周省杯咖啡",
      excerpt: "打车前 30 秒打开官方券包，比价、领券再叫车。通勤族一周下来，差的就是那杯咖啡钱。",
      links: [
        { name: "滴滴出行", url: "https://www.didiglobal.com" },
        { name: "高德地图", url: "https://www.amap.com" }
      ],
      bodyHtml: `<p>打车的两个官方省钱入口：滴滴自己的「福利中心」，和高德的「聚合比价」。一个发券，一个帮你选最便宜的那单。</p><h3>两个入口怎么用</h3><ul><li>滴滴：头像 → 钱包/福利中心，签到领券、看周卡月卡</li><li>高德：打车页直接比价，看预估价再叫车</li><li>特惠快车、拼车：接受稍微等一会儿，单价低一截</li></ul><h3>通勤族的省法</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">固定路线先看「次卡 / 周卡」是否覆盖你常坐的时段</span></div><div class="step"><span class="step__no">2</span><span class="step__text">叫车前在高德里比一次价，选特惠或拼车</span></div><div class="step"><span class="step__no">3</span><span class="step__text">领掉当天能领的券再下单</span></div><div class="step"><span class="step__no">4</span><span class="step__text">高峰期如果显示动态加价，等两分钟再刷，价格常会回落</span></div></div><div class="atip">💡 不赶时间的中长途，先看顺风车：价格能比快车低不少，正规平台下单也安全。</div><div class="awarn">⚠️ 低价车型可能要等更久、不能选上车点，赶飞机高铁这种就别省这个钱。</div><div class="aquote">打车省钱的本质：把「随手叫车」换成「比价再叫车」。</div>`
    },
    {
      id: "alipay",
      cat: "省小钱",
      cover: "assets/img/cover-pay.svg",
      date: "12-04",
      read: "3 分钟",
      tags: ["支付宝", "积分", "立减"],
      title: "🧧 支付宝积分+立减：官方羊毛每天可薅",
      excerpt: "支付宝的省钱藏在「会员积分」和「支付立减」里，全是官方活动，不经过任何第三方。",
      links: [
        { name: "支付宝", url: "https://www.alipay.com" }
      ],
      bodyHtml: `<p>每天扫码付款都在攒的支付宝积分，能换提现额度、缴费红包和各种立减金。入口深，但全免费，属于「顺手就能薅」的官方羊毛。</p><h3>积分最值的换法</h3><ul><li>提现免费额度：常把余额转到银行卡的人刚需</li><li>生活缴费红包：水电燃气直接抵扣</li><li>立减金 / 商超券：超市买单时用</li></ul><h3>每天的顺手操作</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">支付宝 →「我的」→ 支付宝会员</span></div><div class="step"><span class="step__no">2</span><span class="step__text">「签到」和「支付领积分」点一遍，10 秒钟</span></div><div class="step"><span class="step__no">3</span><span class="step__text">进「积分兑换」，优先换提现额度和缴费红包</span></div><div class="step"><span class="step__no">4</span><span class="step__text">付款前看看「支付立减」活动页有没有当期可用的</span></div></div><div class="atip">💡 积分优先换「确定用得上」的东西：提现额度、水电燃气红包，比换实物划算也更不会浪费。</div><div class="awarn">⚠️ 花呗「分期免息」只免手续费不免本金，分期的东西本身该不该买，还是要单独判断。</div><div class="aquote">官方羊毛的特点是稳定但零碎：每天十秒，一个月也是一顿饭钱。</div>`
    },
    {
      id: "wxpay",
      cat: "省小钱",
      cover: "assets/img/cover-pay.svg",
      date: "12-03",
      read: "2 分钟",
      tags: ["微信支付", "提现", "金币"],
      title: "💬 微信支付有优惠：金币换提现免费券",
      excerpt: "微信官方小程序「支付有优惠」，每次支付都送金币，金币能换提现免费券——常把微信零钱转到银行卡的人必备。",
      bodyHtml: `<p>微信提现超过免费额度要收手续费，而官方的「支付有优惠」小程序，就是给普通人省这笔钱的：支付得金币，金币换免费提现券。</p><h3>金币从哪来</h3><ul><li>每次用微信支付后，进小程序都能领金币</li><li>金币当周有效，周日清零前记得换掉</li><li>兑换选项：提现免费券、立减金等</li></ul><h3>操作路径</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">微信搜索「支付有优惠」小程序，加到桌面/浮窗</span></div><div class="step"><span class="step__no">2</span><span class="step__text">每次支付后顺手进去领金币</span></div><div class="step"><span class="step__no">3</span><span class="step__text">每周日之前，把金币换成「提现免费券」或立减金</span></div><div class="step"><span class="step__no">4</span><span class="step__text">提现时选择使用免费券</span></div></div><div class="atip">💡 经常收款的个体户、常用零钱的人，把每周的金币攒满，一年省下的手续费很可观。</div><div class="awarn">⚠️ 金币清零是按周的，设个周日晚上的提醒；兑换额度有上限，以小程序页面为准。</div><div class="aquote">手续费也是成本：官方给了免费券，就没必要白交。</div>`
    },
    {
      id: "ysf",
      cat: "省小钱",
      cover: "assets/img/cover-cashback.svg",
      date: "12-03",
      read: "3 分钟",
      tags: ["云闪付", "银联", "满减"],
      title: "💳 云闪付：银联官方满减，62会员周周领",
      excerpt: "银联官方 App「云闪付」是满减活动最密集的官方渠道：超市、加油、地铁，62 会员每周都有券。",
      bodyHtml: `<p>云闪付是中国银联官方 App，银行和银联的补贴活动基本都在这里发。它不搞花哨的返利，就是直白的满减和折扣。</p><h3>值得长期看的活动</h3><ul><li>62 会员：实名认证就有，每周固定发优惠券包</li><li>超市满减：常用「周三 / 周六」更新，名额有限</li><li>加油、地铁、公交：不少城市有常态立减</li><li>银行卡转账免费：跨行转账不收手续费</li></ul><h3>上手三步</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">应用商店下载云闪付，注册并绑一张常用银行卡</span></div><div class="step"><span class="step__no">2</span><span class="step__text">完成实名认证，领 62 会员身份</span></div><div class="step"><span class="step__no">3</span><span class="step__text">每周固定去「奖励」页看当期活动，先领券再消费</span></div></div><div class="atip">💡 把超市采购固定在活动更新那天（常见周三、周六），顺手用掉当周券，等于每周都打折购物。</div><div class="awarn">⚠️ 活动名额有限，先看「剩余名额」再规划消费；部分活动限定城市和银行，以页面展示为准。</div><div class="aquote">国家队的羊毛不花哨：实名领券，每周去，用掉它。</div>`
    },
    {
      id: "price-protect",
      cat: "省小钱",
      cover: "assets/img/cover-coupon.svg",
      date: "12-02",
      read: "3 分钟",
      tags: ["价保", "京东", "淘宝"],
      title: "📉 价保中心：买完降价，官方给你退差价",
      excerpt: "买完就降价？京东淘宝都有官方「价格保护」，符合条件的直接退差价，最长能保几十天。",
      bodyHtml: `<p>「价保」是最容易被忽略的官方权利：在价保期内，如果商品降价了，你可以申请把差价退回来。全程在官方 App 里操作，不需要找客服扯皮。</p><h3>两家怎么保</h3><ul><li>京东：「我的 → 客户服务 → 价格保护」，家电类常见 30 天价保</li><li>淘宝：订单详情里找「申请价保」，大促期间价保期更长</li><li>系统自动比对降价，符合就直接退</li></ul><h3>操作路径</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">发现自己买的商品降价了</span></div><div class="step"><span class="step__no">2</span><span class="step__text">打开订单，找「价保 / 价格保护」入口</span></div><div class="step"><span class="step__no">3</span><span class="step__text">一键申请，系统比对后差价原路退回</span></div><div class="step"><span class="step__no">4</span><span class="step__text">被拒了可以人工客服再争取一次</span></div></div><div class="atip">💡 买大件后设个「7 天后回看价格」的提醒：很多降价发生在发货前后几天，正是价保窗口期。</div><div class="awarn">⚠️ 以「券后到手价」为准来比对；第三方店铺和部分预售商品可能不参与价保，下单前看商品页标注。</div><div class="aquote">降价了别急着生气，先走价保——这是平台写在规则里的承诺。</div>`
    },
    {
      id: "carrier",
      cat: "省小钱",
      cover: "assets/img/cover-vip.svg",
      date: "12-02",
      read: "3 分钟",
      tags: ["话费", "积分兑换", "视频会员"],
      title: "📞 运营商积分：换话费换会员，清零前花掉",
      excerpt: "手机号每年都在攒积分，能换话费、视频会员和流量包。它们按年清零，不花就白瞎了。",
      bodyHtml: `<p>移动、联通、电信的号每个月都在产生积分，兑换商城里有话费、视频会员、流量包。很多人一年到头没查过一次，到期自动清零。</p><h3>积分能换什么</h3><ul><li>话费直充：最通用的选项，各家都支持</li><li>视频会员月卡：爱优腾经常在架上</li><li>流量包 / 语音包：流量不够用的人刚好</li></ul><h3>查分和兑换路径</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">打开运营商官方 App（中国移动 / 联通 / 电信）</span></div><div class="step"><span class="step__no">2</span><span class="step__text">「我的」→ 积分 / 积分商城，查当前余额</span></div><div class="step"><span class="step__no">3</span><span class="step__text">挑兑换项：优先话费，其次视频会员</span></div><div class="step"><span class="step__no">4</span><span class="step__text">年底前集中换掉，避免清零</span></div></div><div class="atip">💡 把家里每个人的号码都查一遍，积分凑一起兑换，常常够换一张视频年卡或一大笔话费。</div><div class="awarn">⚠️ 收到「积分即将过期」的短信要小心钓鱼链接，兑换只走官方 App；各家的清零规则不同，以官方页面为准。</div><div class="aquote">每个月话费里藏着的积分，是全家人最容易捡回的零钱。</div>`
    }
  ]
};
