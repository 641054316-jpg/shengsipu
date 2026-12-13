/**
 * 集站 Hub · 赚大钱系列文章（A：红利低波指数 / 理财知识）
 * ------------------------------------------------------------------
 * 正文写在 bodyHtml（超文本）。series: dividend | finance-basics（见 data/series.js）
 * 写作规范见 docs/content-roadmap.md 与 docs/series-sop.md：
 * 只讲方法与规则、给官方入口、管理收益预期、不荐股不构成投资建议。
 * ------------------------------------------------------------------
 */
window.ARTICLES_BIG_EARN_A = {
  articles: [
    {
      id: "dividend-intro",
      cat: "赚大钱",
      series: "dividend",
      cover: "assets/img/cover-cashback.svg",
      date: "12-12",
      read: "4 分钟",
      tags: ["红利低波", "入门", "指数"],
      title: "📊 红利低波是什么：为什么「高股息+低波动」适合普通人",
      excerpt: "它不是最赚钱的策略，是最容易拿得住的策略之一。先懂它的原理，再谈买不买。",
      links: [
        { name: "中证指数有限公司官网", url: "https://www.csindex.com.cn" }
      ],
      bodyHtml: `<p>红利低波是一类 Smart Beta 指数策略：在上市满一定时间的公司里，先按股息率挑出分红大方的样本，再按波动率筛掉大涨大跌的，最后按股息率加权。它瞄准的不是「涨得快」，而是「稳稳收息」。</p><h3>它的收益从哪来</h3><ul><li>股息：成分公司每年分红，指数会拿到这部分现金</li><li>价格变化：股价本身涨跌，这部分波动比大盘更缓</li><li>红利再投资：把收到的股息再买入，长期复利的主要来源</li></ul><h3>为什么说适合普通人</h3><ul><li>波动小：回撤体验比宽基温和，拿得住比买得准更重要</li><li>规则透明：选样规则公开，不依赖任何人的判断</li><li>与利率环境相关：利率下行阶段，高股息资产相对吸引力上升</li></ul><h3>它不是什么</h3><ul><li>不是稳赚：指数照样会跌，只是历史波动相对小</li><li>不是高收益策略：牛市里常常跑不过成长风格</li><li>不是存款替代：本金波动风险始终存在</li></ul><div class="atip">💡 判断自己适不适合：如果账户浮亏 15% 你会睡不着并想割肉，任何股票类资产都先缓一缓，先从应急资金和债类配起。</div><div class="awarn">⚠️ 本栏目投资系列文章只讲方法与规则，不构成投资建议；一切以基金合同、招募说明书与官方公告为准。</div><div class="aquote">普通人赚大钱的第一步，不是找到涨得最多的资产，是找到拿得住的资产。</div>`
    },
    {
      id: "dividend-index",
      cat: "赚大钱",
      series: "dividend",
      cover: "assets/img/cover-cashback.svg",
      date: "12-12",
      read: "4 分钟",
      tags: ["编制规则", "中证红利低波"],
      title: "🧮 中证红利低波指数怎么编：看懂规则，就懂它为什么稳",
      excerpt: "股息率排序、波动率筛选、股息率加权——三个规则读明白，策略的脾气就摸清了。",
      links: [
        { name: "中证指数官网 · 指数编制方案", url: "https://www.csindex.com.cn" }
      ],
      bodyHtml: `<p>所有 Smart Beta 策略的脾气，都写在编制方案里。中证红利低波的规则公开可查，读懂三步筛选，你就知道它什么时候强、什么时候弱。</p><h3>选样三步</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">筛选池：上市满一定时间、流动性达标、过去几年连续分红的公司才入围</span></div><div class="step"><span class="step__no">2</span><span class="step__text">按股息率排序：留下分红收益率最高的一批样本</span></div><div class="step"><span class="step__no">3</span><span class="step__text">按波动率再筛：剔除波动最高的部分，剩下的按股息率加权</span></div></div><h3>规则决定了它的脾气</h3><ul><li>银行、煤炭、交运等分红稳定的行业占比往往较高</li><li>遇到极端行情，高股息板块可能整体走弱，行业集中是它的内在风险</li><li>样本每年定期调整，掉出筛选条件的公司会被换出</li></ul><h3>查规则的正确姿势</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">打开中证指数官网，搜「红利低波」找到对应指数页</span></div><div class="step"><span class="step__no">2</span><span class="step__text">下载编制方案 PDF，看选样、加权、调样频率</span></div><div class="step"><span class="step__no">3</span><span class="step__text">看「样本权重」页，了解当前前十权重与行业分布</span></div><div class="step"><span class="step__no">4</span><span class="step__text">对照同类指数（红利、红利质量）比较差异</span></div></div><div class="atip">💡 看懂行业分布比看历史收益更重要：知道你的钱押在哪些行业，回撤来临时才不会慌。</div><div class="awarn">⚠️ 编制方案会修订，调样规则、筛选池条件以官网最新版本为准。</div><div class="aquote">买指数之前先读规则：规则决定的脾气，比行情预测可靠。</div>`
    },
    {
      id: "dividend-etf",
      cat: "赚大钱",
      series: "dividend",
      cover: "assets/img/cover-coin.svg",
      date: "12-12",
      read: "4 分钟",
      tags: ["ETF 对比", "费率", "跟踪误差"],
      title: "🔍 同一个指数，几十只产品怎么选：ETF 对比四件套",
      excerpt: "跟踪同一指数的 ETF，长期收益差异可能来自费率与跟踪误差。四步挑出合适的那只。",
      bodyHtml: `<p>跟踪同一个指数的 ETF，持仓几乎一样，差别在「运营细节」：费率、规模、跟踪误差、分红方式。这些细节每年累计，是长期收益的隐性变量。</p><h3>四件套逐项看</h3><ul><li>管理费+托管费：同类产品从 0.15% 到 0.6% 都有，差距直接进收益</li><li>规模与流动性：规模太小有清盘风险，成交不活跃买卖价差大</li><li>跟踪误差：基金公司官网定期披露，越小说明跟得越紧</li><li>分红方式：红利再投与现金分红，长期复利选前者更省心</li></ul><h3>对比操作路径</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">在交易所官网或行情软件搜指数代码，列出跟踪它的全部产品</span></div><div class="step"><span class="step__no">2</span><span class="step__text">逐只看费率表（基金公司官网产品页），排除高费率的</span></div><div class="step"><span class="step__no">3</span><span class="step__text">看规模与日均成交额，排除过小过冷门的</span></div><div class="step"><span class="step__no">4</span><span class="step__text">查最新年报里的跟踪误差，选跟得最紧的</span></div></div><div class="atip">💡 场外买联接基金也是选择：不用开股票账户，定投更方便，代价是费率略高一层。</div><div class="awarn">⚠️ 买场内 ETF 需要证券账户；警惕任何「代买 ETF」「内部额度」的话术，公开市场产品不存在内部额度。</div><div class="aquote">同类产品比的不是故事，是费率表和跟踪误差。</div>`
    },
    {
      id: "dividend-yield",
      cat: "赚大钱",
      series: "dividend",
      cover: "assets/img/cover-coin.svg",
      date: "12-11",
      read: "3 分钟",
      tags: ["股息率", "估值分位"],
      title: "📈 股息率怎么读：绝对值会骗人，分位不会",
      excerpt: "「现在股息率 6%」是高是低？拿历史分位对照，比拍脑袋靠谱得多。",
      bodyHtml: `<p>股息率 = 每股分红 ÷ 股价。股价跌股息率就升，所以单看绝对值容易误判：6% 可能是便宜，也可能是分红要下调的前兆。正确读法是看历史分位。</p><h3>三个常用口径</h3><ul><li>指数股息率：指数官网与多数行情软件直接给出</li><li>历史分位：当前股息率在过去十年里排第几（越高越接近历史便宜区）</li><li>股息率 vs 十年期国债：两者差距拉大时，高股息资产的相对吸引力上升</li></ul><h3>查分位的路径</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">中证指数官网查当前指数股息率</span></div><div class="step"><span class="step__no">2</span><span class="step__text">行情软件或指数官网找历史数据，拉十年区间</span></div><div class="step"><span class="step__no">3</span><span class="step__text">对比当前值处于什么分位（可用 30%、50%、70% 三档粗分）</span></div><div class="step"><span class="step__no">4</span><span class="step__text">结合国债收益率曲线一起看</span></div></div><div class="atip">💡 分位是慢变量，适合定周期决策（每月看一次），不适合盯盘；把决策频率降下来，动作质量会上升。</div><div class="awarn">⚠️ 股息率分位只回答「贵不贵」，不回答「会不会跌」；便宜区继续下跌是常态，这就是为什么要定投而不是一把梭。</div><div class="aquote">估值工具的作用是定纪律，不是预言涨跌。</div>`
    },
    {
      id: "dividend-exdiv",
      cat: "赚大钱",
      series: "dividend",
      cover: "assets/img/cover-coin.svg",
      date: "12-11",
      read: "4 分钟",
      tags: ["分红除息", "红利税", "复利"],
      title: "💰 分红除息不亏钱的数学：除权、税、再投资三件事",
      excerpt: "很多人以为「分红是左手倒右手」。把除权除息、红利税、再投资三笔账算清，就明白长期差异在哪。",
      bodyHtml: `<p>上市公司分红后股价会「除权除息」：市值减掉分红那部分，你的总资产当天不变。真正产生差异的是之后——红利拿去再投资，长期会多出一份复利。</p><h3>三笔账</h3><ul><li>除权账：分红当天总资产不变，股价下调是数学结果不是损失</li><li>税收账：个人红利税与持股期限挂钩，持有越久税率越低（见本系列税务篇）</li><li>复利账：股息再买入的份额，未来继续产生股息与收益</li></ul><h3>算一笔直观账</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">假设指数股息率 5%，10 万元持仓年分红约 5000 元</span></div><div class="step"><span class="step__no">2</span><span class="step__text">选「红利再投资」，5000 元换成新份额</span></div><div class="step"><span class="step__no">3</span><span class="step__text">新份额下一年继续按股息率产生分红</span></div><div class="step"><span class="step__no">4</span><span class="step__text">二十年以上周期，再投资与现金躺账户的差异会显著拉开</span></div></div><div class="atip">💡 多数基金平台支持默认设置「分红方式：红利再投资」，买完就设好，别留默认现金。</div><div class="awarn">⚠️ 分红不是公司白给的钱，本质是你资产形态的转换（市值 → 现金）；判断价值仍要看公司盈利能力。</div><div class="aquote">分红当天不创造收益，分红再投才创造复利。</div>`
    },
    {
      id: "dividend-tax",
      cat: "赚大钱",
      series: "dividend",
      cover: "assets/img/cover-pay.svg",
      date: "12-10",
      read: "3 分钟",
      tags: ["红利税", "持股期限", "规则"],
      title: "🧾 红利税与持股期限：持有超过一年免税的规则",
      excerpt: "A 股个人投资者的红利税与持股时间挂钩：一个月内最高档、超过一年免征。规则清楚，行为就该跟着改。",
      bodyHtml: `<p>对个人投资者，A 股现金分红的红利税实行差别化征收：持股超过一年免征；一个月到一年按 10%；一个月以内按 20%。转让股票时不另算这笔税。</p><h3>对普通投资者的含义</h3><ul><li>长线持有高股息资产，红利税成本趋近于零</li><li>频繁买卖高股息股票，分红部分会被扣掉两成</li><li>持股期限在卖出时结算：先买后卖的时间决定税率</li></ul><h3>把规则变成动作</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">有意收息的持仓，按「以年为单位」规划，不做月内进出</span></div><div class="step"><span class="step__no">2</span><span class="step__text">买 ETF 同样适用该规则，ETF 自身分红另有规则，以公告为准</span></div><div class="step"><span class="step__no">3</span><span class="step__text">每次操作前算一下：这次交易会不会破坏长持期限</span></div><div class="step"><span class="step__no">4</span><span class="step__text">具体执行细节与最新政策，以证券公司与税务总局口径为准</span></div></div><div class="atip">💡 把「分红前突击买入吃息、除权后立刻卖出」的念头戒掉：税会把这部分收益吃回去，还承担了除权后的波动。</div><div class="awarn">⚠️ 税收规则可能调整，本文为常识性介绍；个案处理以国家税务总局及券商公告为准。</div><div class="aquote">税则不是知识负担，是行为指南：规则说什么，就做什么。</div>`
    },
    {
      id: "dividend-timing",
      cat: "赚大钱",
      series: "dividend",
      cover: "assets/img/cover-grid.svg",
      date: "12-10",
      read: "4 分钟",
      tags: ["定投", "纪律", "估值分位"],
      title: "🎯 不择时怎么买：定投打底 + 估值分位微调",
      excerpt: "预测不了底，就别预测。用「定投打底、分位微调」的两层规则，把择时焦虑关掉。",
      bodyHtml: `<p>择时是普通人亏钱的主要来源之一。更可执行的替代方案是把买入规则化：基础节奏固定，只留一个估值开关做有限微调。</p><h3>两层规则</h3><ul><li>基础层：每月固定日期、固定金额定投，风雨无阻</li><li>微调层：股息率分位进入历史高位（便宜区）时加一档，分位低位（贵区）时减一档</li><li>不做的：清仓、清零定投、一把梭</li></ul><h3>落成一张表</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">定下月基础金额（建议不超过月结余的一半）</span></div><div class="step"><span class="step__no">2</span><span class="step__text">查当月股息率分位，标记 高/中/低 三档</span></div><div class="step"><span class="step__no">3</span><span class="step__text">高档 ×1.5，中档 ×1，低档 ×0.5，按表执行</span></div><div class="step"><span class="step__no">4</span><span class="step__text">每季度复盘一次执行率，而不是收益</span></div></div><div class="atip">💡 执行率比收益率先考核：连续三个月没按表执行，问题在纪律不在策略。</div><div class="awarn">⚠️ 「分位微调」只是节奏工具，不是预测工具；它不保证买在最低点，只保证你不会在狂热时全仓。</div><div class="aquote">把判断交给规则，把精力留给生活。</div>`
    },
    {
      id: "dividend-myths",
      cat: "赚大钱",
      series: "dividend",
      cover: "assets/img/cover-cashback.svg",
      date: "12-09",
      read: "4 分钟",
      tags: ["误区", "价值陷阱", "周期股"],
      title: "⚠️ 红利策略三个误区：高股息 ≠ 低风险",
      excerpt: "高股息可能是便宜，也可能是陷阱。识别周期股波动与价值陷阱，是红利策略的必修课。",
      bodyHtml: `<p>红利策略最大的风险，是把「股息率高」直接当成「安全」。三个常见误区逐个拆开。</p><h3>误区一：高股息 = 低风险</h3><ul><li>股息率高常出现在股价大跌之后，而大跌本身可能有原因</li><li>分红可持续性要看盈利与现金流，不是看单年股息率数字</li></ul><h3>误区二：忽视周期股的波动</h3><ul><li>煤炭、钢铁、航运等周期行业在景气顶点股息率最高</li><li>景气下行时盈利收缩，分红可能大幅缩水</li><li>指数的行业分布是分散工具，不能消除行业本身的周期性</li></ul><h3>误区三：不会识别价值陷阱</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">看分红连续性：过去多年是否稳定分红，还是突击高分红</span></div><div class="step"><span class="step__no">2</span><span class="step__text">看盈利质量：净利润有没有对应现金流支撑</span></div><div class="step"><span class="step__no">3</span><span class="step__text">看行业趋势：所处的行业是成熟稳定还是长期萎缩</span></div><div class="step"><span class="step__no">4</span><span class="step__text">拿不准时交给规则：指数定期调样本身就是一道过滤器</span></div></div><div class="atip">💡 普通人的解法不是学会个股分析，是坚持买指数：让编制规则替你完成第一轮筛选。</div><div class="awarn">⚠️ 任何策略都有失效期；红利低波在成长风格占优的年份会明显跑输，这是特征不是缺陷。</div><div class="aquote">高股息回答的是「现在便宜吗」，不是「这家公司好吗」。两个问题别混。</div>`
    },
    {
      id: "dividend-plan",
      cat: "赚大钱",
      series: "dividend",
      cover: "assets/img/cover-grid.svg",
      date: "12-09",
      read: "4 分钟",
      tags: ["定投计划", "模板", "再平衡"],
      title: "🗂️ 一份红利低波定投计划模板：金额、频率、再平衡、止盈",
      excerpt: "把「我想买红利低波」落成一张可执行的计划表。照抄模板，填上自己的数字就能开始。",
      bodyHtml: `<p>投资计划的价值在于把情绪关在门外。下面这份模板分五栏，全部填完才算计划成立。</p><h3>模板五栏</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">资金来源：只用每月结余的一半以内，绝不借钱不加杠杆</span></div><div class="step"><span class="step__no">2</span><span class="step__text">基础节奏：每月发薪日后固定日定投固定金额</span></div><div class="step"><span class="step__no">3</span><span class="step__text">微调开关：按股息率分位 ×1.5 / ×1 / ×0.5（见本系列择时篇）</span></div><div class="step"><span class="step__no">4</span><span class="step__text">再平衡：每年固定一个月，把股债比例拉回目标（如 40:60）</span></div><div class="step"><span class="step__no">5</span><span class="step__text">退出规则：只设定「目标比例卖出再平衡」，不设「涨到多少全卖」</span></div></div><h3>配套的三条纪律</h3><ul><li>应急资金没配足（6 个月支出）之前，不启动这份计划</li><li>计划成立后 12 个月内不改参数，只记录不折腾</li><li>每年只复盘两次：执行率与比例偏差，不做收益排名</li></ul><div class="atip">💡 把计划表设成手机年度提醒（发薪日 + 年度再平衡日），仪式感能显著提高执行率。</div><div class="awarn">⚠️ 本模板是方法示例，不是投资建议；具体产品与比例请结合自身风险承受能力，并以官方文件为准。</div><div class="aquote">计划的功能不是预测未来，是保证你在任何行情里都有既定动作。</div>`
    },
    {
      id: "fin-compound",
      cat: "赚大钱",
      series: "finance-basics",
      cover: "assets/img/cover-pay.svg",
      date: "12-08",
      read: "3 分钟",
      tags: ["复利", "72 法则", "常识"],
      title: "⏳ 复利的真相：72 法则，以及为什么时间比收益率珍贵",
      excerpt: "72 法则一算就懂复利：收益率翻倍，翻倍时间减半；本金翻倍，时间不变。前者难，后者可控。",
      bodyHtml: `<p>72 法则是复利的口算工具：资金翻倍所需年数 ≈ 72 ÷ 年化收益率。6% 需要 12 年，9% 需要 8 年。它同时告诉你两件事：收益率的提升很珍贵，但开始时间的提前更珍贵。</p><h3>算三笔就明白</h3><ul><li>同样 6%：25 岁开始 vs 35 岁开始，到 60 岁差出整整一个数量级</li><li>同样 20 年：5% 与 8% 的差距，接近本金差一倍</li><li>每月定投 1000 元，10 年与 20 年的积累不是 2 倍关系，是复利曲线的关系</li></ul><h3>复利成立的前提</h3><ul><li>收益要能留存并再投资，中途取用就打断复利</li><li>长期正期望：先保证不亏光，再谈收益率</li><li>没有高成本摩擦：费率、频繁交易都在磨损复利</li></ul><div class="atip">💡 给「开始时间」定价：每晚一年开始，等于永久损失那一年尾部的全部复利。这是劝人早开始最诚实的理由。</div><div class="awarn">⚠️ 复利是数学，不是承诺；任何「保证复利XX%」的宣传都违反常识，直接否掉。</div><div class="aquote">复利公式里你最可控的变量，是时间，不是收益率。</div>`
    },
    {
      id: "fin-inflation",
      cat: "赚大钱",
      series: "finance-basics",
      cover: "assets/img/cover-coin.svg",
      date: "12-08",
      read: "3 分钟",
      tags: ["通胀", "购买力", "常识"],
      title: "🎈 通胀怎么偷走购买力：为什么「不投资也是一种风险」",
      excerpt: "现金不会变少，但能买到的东西会变少。理解实际收益率，才理解长期主义的必要性。",
      bodyHtml: `<p>通胀不偷走你的存款数字，它偷走存款的购买力。3% 的通胀下，今天的 10 万元，20 年后大约只相当于现在的 5.5 万元购买力。这就是「躺在账上的钱也在亏」的数学含义。</p><h3>核心概念：实际收益率</h3><ul><li>实际收益率 ≈ 名义收益率 − 通胀率（粗略口径）</li><li>活期存款利率低于通胀时，实际收益率为负</li><li>投资的第一目标不是暴富，是让实际收益率为正</li></ul><h3>对照自查</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">列出自己主要资金的收益率（存款、货基、理财）</span></div><div class="step"><span class="step__no">2</span><span class="step__text">用近年的平均通胀水平做减法</span></div><div class="step"><span class="step__no">3</span><span class="step__text">实际收益率为负的部分，就是需要重新配置的部分</span></div><div class="step"><span class="step__no">4</span><span class="step__text">先补足应急资金，再谈收益目标</span></div></div><div class="atip">💡 把「跑赢通胀」作为理财的第一目标，比「翻倍」更现实，也更能约束你的风险偏好。</div><div class="awarn">⚠️ 不要为了跑赢通胀去追逐高风险的「高收益产品」——用本金风险换收益率，方向就错了。</div><div class="aquote">通胀是慢刀子，但它从不休息；你的钱也需要一份工作。</div>`
    },
    {
      id: "fin-fees",
      cat: "赚大钱",
      series: "finance-basics",
      cover: "assets/img/cover-pay.svg",
      date: "12-07",
      read: "3 分钟",
      tags: ["费率", "隐性成本"],
      title: "✂️ 费率是被忽视的收益：管理费、托管费、申赎费一年差多少",
      excerpt: "两只同类产品收益差 0.5%，十年下来差出一部手机。费率是少数「事前可知」的变量。",
      bodyHtml: `<p>收益率不可预测，费率白纸黑字。管理费、托管费、销售服务费、申购赎回费加在一起，每年悄悄抽走的部分，长期复利下差距惊人。</p><h3>常见的费率构成</h3><ul><li>管理费+托管费：指数基金常见 0.2%-0.6%/年，主动基金更高</li><li>销售服务费：C 类份额按日计提，适合短持；A 类一次性申购费，适合长持</li><li>申购赎回费：持有不满 7 天赎回惩罚性费率可达 1.5%</li></ul><h3>省钱三查</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">买前查产品页费率表，同类横向比</span></div><div class="step"><span class="step__no">2</span><span class="step__text">按持有期选份额类别：长持选 A，短持选 C（以具体费率为准）</span></div><div class="step"><span class="step__no">3</span><span class="step__text">杜绝 7 天内赎回，那是纯粹的费率损失</span></div></div><div class="atip">💡 把「费率差」换算成钱：10 万元本金、0.4% 的费率差，20 年累计差额可观——这是挑基金时唯一能确定的数字。</div><div class="awarn">⚠️ 别为「历史业绩好」支付更高费率：业绩会均值回归，费率不会。</div><div class="aquote">你无法预测收益，但你可以确定成本。先确定能确定的。</div>`
    },
    {
      id: "fin-drawdown",
      cat: "赚大钱",
      series: "finance-basics",
      cover: "assets/img/cover-grid.svg",
      date: "12-07",
      read: "3 分钟",
      tags: ["回撤", "风险认知"],
      title: "📉 回撤与最大回撤：先想清楚能亏多少，再谈赚多少",
      excerpt: "最大回撤不是吓唬人的数字，是你未来某天真实会经历的账面亏损。提前对表，才不会在底部交出筹码。",
      bodyHtml: `<p>最大回撤 = 区间内从最高点到最低点的跌幅。它是投资体验的「疼痛刻度」：回撤 20% 与 50%，需要的回本涨幅分别是 25% 与 100%。</p><h3>回本数学：跌得越深，回本越难</h3><ul><li>跌 10%，需涨 11% 回本</li><li>跌 30%，需涨 43% 回本</li><li>跌 50%，需涨 100% 回本</li></ul><h3>给自己做风险对表</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">查你持有的（或打算买的）资产历史最大回撤</span></div><div class="step"><span class="step__no">2</span><span class="step__text">问自己：如果现在亏损这个幅度，我会不会卖出</span></div><div class="step"><span class="step__no">3</span><span class="step__text">会卖出 → 降低这类资产的比例，直到「拿得住」</span></div><div class="step"><span class="step__no">4</span><span class="step__text">把答案写进投资计划，作为仓位上限的依据</span></div></div><div class="atip">💡 仓位是唯一真正可控的风险工具：拿不住的正确解法不是练心态，是减仓到睡得着。</div><div class="awarn">⚠️ 历史最大回撤不代表未来上限；极端时期可能超过历史极值，配置时留余量。</div><div class="aquote">风险不是波动本身，是波动出现时你被迫割肉。</div>`
    },
    {
      id: "fin-sharpe",
      cat: "赚大钱",
      series: "finance-basics",
      cover: "assets/img/cover-grid.svg",
      date: "12-06",
      read: "3 分钟",
      tags: ["夏普比率", "风险调整收益"],
      title: "⚖️ 收益要除以风险看：夏普比率的常识用法",
      excerpt: "两只基金都年化 10%，一个波动 8%、一个波动 20%。夏普比率帮你选出「性价比」更高的那个。",
      bodyHtml: `<p>夏普比率 = （组合收益 − 无风险收益）÷ 波动率。它回答的问题很朴素：你为每一份收益，承受了多少波动。</p><h3>怎么用它</h3><ul><li>同类资产横向比较才有意义，跨类别比较容易误导</li><li>夏普高 = 同样收益下波动更小，长期持有体验更好</li><li>看长期口径（3-5 年），单年夏普噪音很大</li></ul><h3>实操路径</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">在基金详情页或三方平台找到「夏普比率」指标</span></div><div class="step"><span class="step__no">2</span><span class="step__text">只比较同一类型、同一期限的产品</span></div><div class="step"><span class="step__no">3</span><span class="step__text">夏普明显偏低又说不清原因的，查它的持仓集中度</span></div><div class="step"><span class="step__no">4</span><span class="step__text">把它当辅助指标，最终仍回到费率、跟踪误差、回撤三件套</span></div></div><div class="atip">💡 家庭资产表的夏普思维：把存款、债、股的收益与波动放一起看，比逐个看收益更有信息量。</div><div class="awarn">⚠️ 夏普比率基于历史波动，不预测未来；它是体检指标，不是买入信号。</div><div class="aquote">投资比的不是谁赚得多，是谁用更少的颠簸赚到同样的收益。</div>`
    },
    {
      id: "fin-assets-class",
      cat: "赚大钱",
      series: "finance-basics",
      cover: "assets/img/cover-grid.svg",
      date: "12-06",
      read: "4 分钟",
      tags: ["资产大类", "常识"],
      title: "🧱 认识资产大类：现金、债、股、黄金、房产各自的角色",
      excerpt: "没有最好的资产，只有各司其职的资产。把每一类的「角色」说清，配置就有了地图。",
      bodyHtml: `<p>资产配置的前提是知道每类资产擅长什么。用「球队」来理解：有人守门、有人中场、有人冲锋，赢球靠阵型不靠单个球星。</p><h3>五类资产的角色卡</h3><ul><li>现金类（存款、货基）：守门员——流动性与安全，收益垫底</li><li>债券类：中场——稳定票息，股市震荡时的缓冲垫</li><li>股票类（指数为主）：前锋——长期收益主要来源，波动最大</li><li>黄金：替补席——极端时期的对冲，小比例配置</li><li>房产：重装备——金额大流动性差，自住优先，不按投资品炒作</li></ul><h3>自查阵容合理性</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">列出全部资产与占比</span></div><div class="step"><span class="step__no">2</span><span class="step__text">检查守门员：应急资金是否覆盖 6 个月支出</span></div><div class="step"><span class="step__no">3</span><span class="step__text">检查前锋：股票类是否超过「拿得住」的上限</span></div><div class="step"><span class="step__no">4</span><span class="step__text">检查替补：有没有任何对冲或分散成分</span></div><div class="step"><span class="step__no">5</span><span class="step__text">按「角色缺口」而非「收益诱惑」做下一步动作</span></div></div><div class="atip">💡 多数家庭的问题不是缺前锋，是阵容单一：全现金或全房产。先补角色，再谈优化。</div><div class="awarn">⚠️ 每类资产内部仍有风险差异；「债券」「理财」不是安全同义词，看底层资产。</div><div class="aquote">配置的艺术，是让每类资产只干它擅长的事。</div>`
    },
    {
      id: "fin-emergency",
      cat: "赚大钱",
      series: "finance-basics",
      cover: "assets/img/cover-pay.svg",
      date: "12-05",
      read: "3 分钟",
      tags: ["应急资金", "流动性"],
      title: "🛟 应急资金怎么放：货币基金、存款的流动性阶梯",
      excerpt: "应急资金的唯一 KPI 是「随取随用」。收益是次要的，别把它锁进任何封闭期产品。",
      bodyHtml: `<p>应急资金的标准：覆盖 3-6 个月的家庭刚性支出。它的评价维度和投资完全相反：第一看流动性，第二看安全性，收益排最后。</p><h3>流动性阶梯</h3><ul><li>第一层：活期与货币基金，T+0 或 T+1 到账，放一个月支出</li><li>第二层：可提前支取的定期/同业存单类，放两三个月支出</li><li>第三层：短期国债或定存，收益稍高，赎回稍慢</li></ul><h3>搭建三步</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">算出家庭每月刚性支出（房贷房租、吃饭、通勤、保险）</span></div><div class="step"><span class="step__no">2</span><span class="step__text">乘以 6，得出目标金额</span></div><div class="step"><span class="step__no">3</span><span class="step__text">按上面的阶梯分配比例，放在与消费账户隔离的地方</span></div><div class="step"><span class="step__no">4</span><span class="step__text">用掉就优先补回，永远保持满格</span></div></div><div class="atip">💡 应急资金放在「取用有一点麻烦但不至于拿不出来」的账户，反而不会被日常消费顺手花掉。</div><div class="awarn">⚠️ 任何封闭期超过一年的产品都不适合当应急资金；收益差 1% 换来的流动性风险不值得。</div><div class="aquote">应急资金是你所有投资计划的免疫系统的底气：它满格，你才不会在低点被迫卖出。</div>`
    },
    {
      id: "fin-scams",
      cat: "赚大钱",
      series: "finance-basics",
      cover: "assets/img/cover-shield.svg",
      date: "12-05",
      read: "4 分钟",
      tags: ["防骗", "合规", "总纲"],
      title: "🚨 理财防骗地图：所有「保本高收益」的共同结构",
      excerpt: "收益率超过常识上限还承诺保本，只有一个解释。这张地图覆盖理财骗局的主要变体。",
      bodyHtml: `<p>合法金融产品没有「保本高收益」。收益率明显超过无风险利率还声称稳赚，性质只有一种。看懂共同结构，任何变体都能识别。</p><h3>骗局的共同结构</h3><ul><li>包装：伪造监管牌照、假官网、蹭知名机构名义</li><li>门槛话术：「内部额度」「限量名额」「老师带单」</li><li>现金流：新钱付旧息，前期提现顺畅建立信任</li><li>崩盘：拉够人头或额度吃紧后，无法出金</li></ul><h3>高危变体清单</h3><ul><li>「稳赚」外汇/数字货币跟单平台</li><li>元宇宙、区块链名义的「理财」</li><li>养老山庄、消费返利的资金盘</li><li>股票群「老师」喊单后引导去无监管平台交易</li></ul><h3>三条硬标准</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">查牌照：在监管机构官网查机构与产品备案，查不到一律不投</span></div><div class="step"><span class="step__no">2</span><span class="step__text">算收益：显著超过长期无风险利率上限还承诺稳赚的，直接否</span></div><div class="step"><span class="step__no">3</span><span class="step__text">看通道：钱必须进对公监管账户；让你转到个人账户的，100% 是骗局</span></div></div><div class="atip">💡 装国家反诈中心 App 并开启预警；遇到拿不准的产品，先打 96110 问一句再决定。</div><div class="awarn">⚠️ 本系列所有文章均不推荐具体产品；任何自称「集站 Hub 官方荐股群」的都是仿冒。</div><div class="aquote">高收益与保本不可兼得，这是数学；谁声称兼得，谁就是在说谎。</div>`
    }
  ]
};
