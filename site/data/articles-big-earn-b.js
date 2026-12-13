/**
 * 集站 Hub · 赚大钱系列文章（B：资产配置 / 投资自己）
 * ------------------------------------------------------------------
 * 正文写在 bodyHtml（超文本）。series: allocation | self-invest（见 data/series.js）
 * 写作规范见 docs/content-roadmap.md 与 docs/series-sop.md：
 * 只讲方法与规则、给官方入口、管理收益预期、不荐股不构成投资建议。
 * ------------------------------------------------------------------
 */
window.ARTICLES_BIG_EARN_B = {
  articles: [
    {
      id: "alloc-four",
      cat: "赚大钱",
      series: "allocation",
      cover: "assets/img/cover-grid.svg",
      date: "12-04",
      read: "4 分钟",
      tags: ["四笔钱", "框架", "入门"],
      title: "🏦 资产配置第一课：把家里的钱分成四笔",
      excerpt: "配置的本质不是挑产品，是给每笔钱定性：要花的、保命的、生钱的、求稳的。混在一起就管不好。",
      bodyHtml: `<p>家庭理财失败的第一原因不是买错产品，是「账户混用」：应急的钱进了股市，养老的钱买了短期理财，消费的钱躺在活期。四笔钱框架把这事拆清楚。</p><h3>四笔钱的分工</h3><ul><li>活钱管理：3-6 个月日常开销，货币基金即可，图随取随用</li><li>保险保障：保费预算单独列支，先把大风险转移出去</li><li>稳健理财：1-3 年要用的钱（换车、装修），债类为主，波动小</li><li>长期投资：5 年以上不用的钱，股票类资产放这里</li></ul><h3>自检三问</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">股市里的钱，万一这个月就要用，你会不会被迫卖出？（会 → 活钱不足）</span></div><div class="step"><span class="step__no">2</span><span class="step__text">家里大额医疗支出，靠存款硬扛还是靠保险？（硬扛 → 保障缺位）</span></div><div class="step"><span class="step__no">3</span><span class="step__text">5 年后要用的钱，现在是不是锁在长期产品里？（是 → 期限错配）</span></div></div><div class="atip">💡 发薪日先按比例分账（比如 10% 保险、20% 稳健、20% 长期、50% 活钱与消费），分完再消费，顺序决定成败。</div><div class="awarn">⚠️ 四笔钱的边界要守住：牛市里最危险的动作，是把活钱和保命钱挪进股市。</div><div class="aquote">先分钱，再投资：账户清楚的家庭，很难出现财务事故。</div>`
    },
    {
      id: "alloc-sb",
      cat: "赚大钱",
      series: "allocation",
      cover: "assets/img/cover-grid.svg",
      date: "12-04",
      read: "4 分钟",
      tags: ["股债平衡", "60/40", "波动"],
      title: "⚖️ 股债平衡：一个能扛住大部分行情的朴素框架",
      excerpt: "股债各半不是平庸，是让下跌时你有子弹、上涨时你有仓位。比例先于产品。",
      bodyHtml: `<p>资产配置研究的共识之一：组合长期的收益体验，主要由「股债比例」决定，而不是具体买了哪只基金。这就是先定比例、再选产品的意义。</p><h3>为什么股债要搭配</h3><ul><li>股：长期收益高，短期波动大</li><li>债：收益温和，与股票的相关性低，下跌时提供缓冲</li><li>组合波动小于单类资产，回撤浅了才拿得住</li></ul><h3>定比例的两把尺子</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">风险尺：查目标指数历史最大回撤，按「股类占比 × 回撤」估算自己能承受的账面亏损</span></div><div class="step"><span class="step__no">2</span><span class="step__text">期限尺：这笔钱 5 年内不用，股类比例才可以高；3 年内要用，股类降到三成以下</span></div><div class="step"><span class="step__no">3</span><span class="step__text">两把尺子取更保守的那个，定下初始比例（如 40:60）</span></div></div><h3>常见比例参考</h3><ul><li>起步阶段（本金少、期限长）：股 50-60%</li><li>家庭责任重（房贷、育儿）：股 30-40%</li><li>临近大额支出：股 10-20%</li></ul><div class="atip">💡 比例定了就写进投资计划；每年再平衡一次（见本系列再平衡篇），其余时间不看盘。</div><div class="awarn">⚠️ 债券类并非零风险：看清底层是利率债、信用债还是含权产品，期限与底层决定波动。</div><div class="aquote">配置决定的不是收益上限，是你能拿多久——拿多久，才决定你最终赚多少。</div>`
    },
    {
      id: "alloc-rebalance",
      cat: "赚大钱",
      series: "allocation",
      cover: "assets/img/cover-grid.svg",
      date: "12-03",
      read: "4 分钟",
      tags: ["再平衡", "卖高买低", "纪律"],
      title: "🔄 再平衡：唯一一种「卖高买低」还能执行的方法",
      excerpt: "涨多的卖一点补到跌多的，听上去反人性，但它是规则。一年一次，涨跌都照做。",
      bodyHtml: `<p>再平衡 = 定期把组合比例拉回目标值。股市涨多了卖股补债，跌多了卖债补股。它是资产配置里唯一自带「高抛低吸」属性的机制，而且完全不需要预测行情。</p><h3>两种常用做法</h3><ul><li>定期法：每年固定日期（如元旦后第一周）做一次，简单可执行</li><li>带宽法：某类资产偏离目标 ±5 个百分点就触发，更精细但要多留意</li></ul><h3>操作清单</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">记录目标比例（如股 40 : 债 60）</span></div><div class="step"><span class="step__no">2</span><span class="step__text">盘点当前比例，算偏差</span></div><div class="step"><span class="step__no">3</span><span class="step__text">偏差超阈值：用新钱买低配资产优先（省交易成本与税费）</span></div><div class="step"><span class="step__no">4</span><span class="step__text">没有新钱时，卖高配补低配，一次做完不纠结</span></div><div class="step"><span class="step__no">5</span><span class="step__text">记录本次操作与理由，明年对照</span></div></div><h3>它为什么有效</h3><ul><li>强制在上涨后止盈一部分，避免仓位越涨越重</li><li>强制在下跌后加仓，把再平衡收益收进口袋</li><li>把情绪决策替换成机械动作</li></ul><div class="atip">💡 用「当月新增资金」做再平衡最省成本：不卖出就完成比例修正，特别适合定投家庭。</div><div class="awarn">⚠️ 再平衡频率别过高：每季度以上为佳，过于频繁只增加摩擦成本。</div><div class="aquote">再平衡赚的不是眼光的钱，是纪律的钱。</div>`
    },
    {
      id: "alloc-age",
      cat: "赚大钱",
      series: "allocation",
      cover: "assets/img/cover-grid.svg",
      date: "12-03",
      read: "3 分钟",
      tags: ["生命周期", "年龄", "比例"],
      title: "🕰️ 不同人生阶段的配置重点：20 岁、30 岁、40 岁各不同",
      excerpt: "「100 减年龄」这类公式只是起点。真正的变量是：收入稳定性、家庭责任、投资期限。",
      bodyHtml: `<p>人生阶段决定配置重心：年轻时输得起，中年扛着家庭，临退休求稳。与其记公式，不如记住每个阶段的「主要矛盾」。</p><h3>三个阶段三件事</h3><ul><li>单身起步期（20-30）：重点是攒下第一桶金和应急金，投资以定投指数为主，敢配置股票类</li><li>家庭成长期（30-45）：收入高但责任重，保险配齐、教育养老目标钱分开、股债平衡开始严格执行</li><li>稳健守护期（45+）：逐渐降低股类比例，强调流动性与保本结构，退休现金流规划提上日程</li></ul><h3>给自己定档</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">写下：月结余、刚性负债、家庭责任、5 年内大额支出</span></div><div class="step"><span class="step__no">2</span><span class="step__text">用风险尺与期限尺（见股债平衡篇）算出当前股类上限</span></div><div class="step"><span class="step__no">3</span><span class="step__text">对照当前实际比例，列出「下一年只做一件事」的调整</span></div><div class="step"><span class="step__no">4</span><span class="step__text">每两年重新定档一次</span></div></div><div class="atip">💡 阶段切换的信号不是年龄，是事件：结婚、生娃、换房、换工作——发生时立刻重新做一次配置。</div><div class="awarn">⚠️ 任何年龄公式都是粗糙参考；收入波动大的人，比例应比同龄人更保守。</div><div class="aquote">配置跟着人生走：不是管理钱，是管理钱背后的人生阶段。</div>`
    },
    {
      id: "alloc-global",
      cat: "赚大钱",
      series: "allocation",
      cover: "assets/img/cover-grid.svg",
      date: "12-02",
      read: "4 分钟",
      tags: ["全球分散", "QDII", "汇率"],
      title: "🌍 全球分散：为什么组合里可以有一点「外面的市场」",
      excerpt: "单一市场、单一货币都有系统性风险。QDII 基金给了普通家庭一个低门槛的分散工具。",
      bodyHtml: `<p>把全部资产放在单一市场，等于押注一个经济体的全部风险。全球分散的目的不是收益更高，是让「本地出问题时，组合里还有别的东西在上班」。</p><h3>普通人的分散工具</h3><ul><li>QDII 基金：用人民币投资海外市场的公募基金，门槛低</li><li>黄金：与股债相关性低，小比例（5-10%）作对冲</li><li>港股通类产品：投资中国资产的另一条通道</li></ul><h3>参与要点</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">查 QDII 额度状态与申购限制（基金公司官网公告）</span></div><div class="step"><span class="step__no">2</span><span class="step__text">对比费率与跟踪误差，优选规模大、成立久的</span></div><div class="step"><span class="step__no">3</span><span class="step__text">理解汇率因素：人民币计价收益 = 市场收益 ± 汇率波动</span></div><div class="step"><span class="step__no">4</span><span class="step__text">控制在股票类资产的 10-20%，别当主力</span></div></div><div class="atip">💡 全球分散是「比例」的艺术：海外占比一点点，组合的抗单边风险就上了一个台阶。</div><div class="awarn">⚠️ QDII 存在限购、暂停申购的可能；汇率双向波动，别把它当成炒汇工具。</div><div class="aquote">分散的本质是承认自己不知道哪个市场最好。</div>`
    },
    {
      id: "alloc-onefund",
      cat: "赚大钱",
      series: "allocation",
      cover: "assets/img/cover-grid.svg",
      date: "12-02",
      read: "3 分钟",
      tags: ["极简", "目标风险", "懒人"],
      title: "🥢 从一只基金开始：没时间研究者的极简配置",
      excerpt: "配置不必从三十个账户开始。目标风险基金（固收+、平衡型）把股债打包，一只就是一套配置。",
      bodyHtml: `<p>知道自己该配 40:60，却没精力维护三四个账户？目标风险类产品（平衡混合、固收+、二八轮动等）把股债比例写进合同，一只基金就是一套微缩配置。</p><h3>这类产品的样子</h3><ul><li>固定比例型：合同约定股债中枢（如 30:70），定期再平衡内置</li><li>目标日期型：随目标年份临近自动降低股类比例</li><li>固收+：债打底、小仓位股票增强，波动介于债与平衡之间</li></ul><h3>挑选三步</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">先想清楚自己的目标股类占比，再找中枢匹配的产品</span></div><div class="step"><span class="step__no">2</span><span class="step__text">看合同与招募说明书里的比例约定与调整规则</span></div><div class="step"><span class="step__no">3</span><span class="step__text">比费率与规模，查成立以来的最大回撤是否在自己忍受线内</span></div></div><h3>极简方案的边界</h3><ul><li>适合：本金不大、时间有限、能接受平均收益的家庭</li><li>不适合：想深度定制、追求超额收益的人——那需要自己动手</li><li>进阶路径：先用极简方案跑起来，本金与认知同步增长后再拆分</li></ul><div class="atip">💡 「先有一套能跑的配置」比「永远在研究完美配置」重要一百倍。</div><div class="awarn">⚠️ 打包产品不等于低风险：股类中枢决定波动，买前看持仓比例，不买看不懂的。</div><div class="aquote">配置的最高境界，是你半年不看账户，它依然按规则运转。</div>`
    },
    {
      id: "alloc-review",
      cat: "赚大钱",
      series: "allocation",
      cover: "assets/img/cover-grid.svg",
      date: "12-01",
      read: "4 分钟",
      tags: ["年度检视", "清单", "家庭财务"],
      title: "📋 家庭财务年度体检清单：一小时，八个检查项",
      excerpt: "和体检一样，家庭财务也需要每年一次系统性检查。照着清单过一遍，问题提前一年发现。",
      bodyHtml: `<p>家庭财务最大的风险不是单次亏损，是长期无人检视导致的结构性问题：保单过期、比例漂移、应急金被挪用。每年一次体检，一小时解决。</p><h3>八项检查清单</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">应急金：是否覆盖 6 个月支出？动用了就优先补回</span></div><div class="step"><span class="step__no">2</span><span class="step__text">负债：利率有没有更优方案？月供占收入是否超三分之一</span></div><div class="step"><span class="step__no">3</span><span class="step__text">保障：保单是否有效、保额是否匹配当前收入与负债</span></div><div class="step"><span class="step__no">4</span><span class="step__text">比例：股债实际占比与目标偏差是否超 5 个百分点</span></div><div class="step"><span class="step__no">5</span><span class="step__text">成本：全部持仓的费率加总，有没有明显可替换的</span></div><div class="step"><span class="step__no">6</span><span class="step__text">期限：未来 3 年的大额支出，钱是否都放在了对应期限里</span></div><div class="step"><span class="step__no">7</span><span class="step__text">记录：这一年新增的财务决定，是否都写进了计划</span></div><div class="step"><span class="step__no">8</span><span class="step__text">目标：明年家庭财务的一件大事是什么，提前定动作</span></div></div><h3>体检的正确产出</h3><ul><li>一张更新后的资产配置表（写进计划文档）</li><li>一份下一年只做 1-3 个动作的调整清单</li><li>一次家庭会议：两个人对同一套数字达成一致</li></ul><div class="atip">💡 把体检日固定在每年第一个周末，和再平衡同一天做，效率最高。</div><div class="awarn">⚠️ 体检不是查「今年赚了多少」，是查「结构对不对」：收益是结果，结构才是原因。</div><div class="aquote">家庭财务的崩溃，很少来自一笔大亏，多来自十年的无人问津。</div>`
    },
    {
      id: "self-roi",
      cat: "赚大钱",
      series: "self-invest",
      cover: "assets/img/cover-write.svg",
      date: "12-01",
      read: "4 分钟",
      tags: ["投资自己", "ROI", "复利"],
      title: "🎯 投资自己的 ROI：为什么这是回报率最高的资产",
      excerpt: "一份能加薪 20% 的技能，比任何理财产品收益都高——前提是你知道怎么算这笔账。",
      bodyHtml: `<p>月薪 1 万，学一门技能后跳槽涨到 1.3 万：年增收 3.6 万，持续几十年。算成年化，这是任何指数都给不了的收益率。投资自己的特殊性在于：本金是时间，收益是终身现金流。</p><h3>怎么估算一件事的 ROI</h3><ul><li>收益口径：涨薪幅度 × 年数；副业收入；省下的外包费用</li><li>成本口径：学费 + 学习时间折算成时薪的机会成本</li><li>概率口径：这门技能落地的可能性（行业需求、自身基础）</li></ul><h3>三类高 ROI 投入</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">主业核心技能：离工资最近，加薪谈判里最硬的筹码</span></div><div class="step"><span class="step__no">2</span><span class="step__text">可迁移技能：写作、表达、数据分析、AI 工具，跨行业保值</span></div><div class="step"><span class="step__no">3</span><span class="step__text">健康与精力：决定你能工作多少年（详见省大钱系列）</span></div></div><h3>避开的三个坑</h3><ul><li>囤课不学：买课的行为快感替代了学习的真实收益</li><li>学而不练：没有产出的学习，一年后全部折旧</li><li>追热点：什么火学什么，不如把现有技能往深打一层</li></ul><div class="atip">💡 给自己定一条规则：每年收入的一定比例（如 5-10%）预算给学习，花完为止——既保证投入又防冲动消费。</div><div class="awarn">⚠️ 「包就业」「保证涨薪」的培训包装贷款（培训贷）风险极高，签约前冷静 72 小时。</div><div class="aquote">你的职业生涯还有几十年：这个期限下，任何 skill 都是一支成长股。</div>`
    },
    {
      id: "self-skill",
      cat: "赚大钱",
      series: "self-invest",
      cover: "assets/img/cover-write.svg",
      date: "11-30",
      read: "4 分钟",
      tags: ["技能选择", "T 型", "稀缺"],
      title: "🧭 技能怎么选：需求 × 稀缺 × 不可替代的三角",
      excerpt: "选技能像选资产：看需求（市场）、稀缺（供给）、复利（积累性）。三角缺一，回报都会打折。",
      bodyHtml: `<p>同样是学一门手艺，回报差异巨大。用选资产的框架选技能：先看市场需求有多大，再看供给有多稀缺，最后看它能不能持续积累。</p><h3>三个维度</h3><ul><li>需求：市场上有人为它付钱吗？付多少？（看招聘网站薪资区间）</li><li>稀缺：会的人多吗？供需比决定议价权</li><li>积累：干十年是「十年经验」还是「一年经验用十年」？</li></ul><h3>T 型策略</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">竖轴：把主业技能打到前 25%（够硬）</span></div><div class="step"><span class="step__no">2</span><span class="step__text">横轴：加一项与主业组合的副技能（如工程师 + 写作、销售 + 数据）</span></div><div class="step"><span class="step__no">3</span><span class="step__text">交叉点：找「两个都不顶尖、组合起来稀缺」的位置，这是性价比最高的差异化</span></div><div class="step"><span class="step__no">4</span><span class="step__text">每 2 年评估一次三角，决定加深度还是加宽度</span></div></div><div class="atip">💡 「主业 + AI 工具」是当下最便宜的一条横轴：同样交付，快人一步，价值立刻显现。</div><div class="awarn">⚠️ 纯体力型、无积累型技能（重复性流水线动作）要警惕长期被替代的风险；用业余时间补一条有积累的横轴。</div><div class="aquote">最值钱的位置，永远是两个领域的交叉点。</div>`
    },
    {
      id: "self-ai",
      cat: "赚大钱",
      series: "self-invest",
      cover: "assets/img/cover-data.svg",
      date: "11-30",
      read: "4 分钟",
      tags: ["AI 工具", "杠杆", "工作流"],
      title: "🤖 用 AI 给自己加杠杆：把 AI 当学徒的正确姿势",
      excerpt: "同样用 AI，有人效率翻倍，有人只会聊天。差别在于：你是把它当搜索引擎，还是当可调教的学徒。",
      bodyHtml: `<p>AI 对个人的意义是「便宜的杠杆」：把重复性脑力劳动外包出去，自己的时间聚焦在判断和把关上。用得好的人，产出直接翻倍。</p><h3>三级用法</h3><ul><li>一级（搜索替代）：问问题、查资料、翻译润色——多数人停在这里</li><li>二级（流程外包）：写周报、做表格、整理会议纪要、代码初稿</li><li>三级（流程再造）：把整段工作流拆给 AI，人只做审核与决策</li></ul><h3>把 AI 培养成学徒</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">给背景：你是谁、给谁做、标准是什么</span></div><div class="step"><span class="step__no">2</span><span class="step__text">给范例：贴一段你写的好东西，让它模仿风格</span></div><div class="step"><span class="step__no">3</span><span class="step__text">给反馈：指出哪里不对，让它重写——三轮之后质量显著上升</span></div><div class="step"><span class="step__no">4</span><span class="step__text">沉淀：把满意的提示词存成模板，下次直接复用</span></div></div><h3>安全边界</h3><ul><li>公司机密、客户数据、身份证件信息不粘贴给任何 AI 服务</li><li>AI 的事实性内容必须核对，它是流畅的，不是正确的</li><li>关键决策（法律、医疗、财务）AI 只做参考，人负责</li></ul><div class="atip">💡 每周花 30 分钟，把本周做过最机械的一段工作写成提示词模板——一年后你会拥有一套私人自动化库。</div><div class="awarn">⚠️ 别用 AI 生成的内容冒充专业意见对外输出（合同、报告）：出了问题，责任在你不在它。</div><div class="aquote">AI 不会淘汰你，会用 AI 的同行会。</div>`
    },
    {
      id: "self-english",
      cat: "赚大钱",
      series: "self-invest",
      cover: "assets/img/cover-write.svg",
      date: "11-29",
      read: "3 分钟",
      tags: ["英语", "信息差", "最小可用"],
      title: "🌐 英语这门资产：不为考试，为「信息差红利」",
      excerpt: "英语的实际价值不是谈资，是第一手信息、更广的市场和更便宜的信任成本。最小可用路径在这里。",
      bodyHtml: `<p>同一个领域的资料，英文一手信息通常比中文二手转述早几个月；海外远程工作的薪资池也更大。英语是少数「学一次、用几十年、不打折」的技能。</p><h3>它值钱在哪</h3><ul><li>信息差：行业文档、论文、产品发布的第一手来源</li><li>市场差：远程接单、跨境副业、海外平台的机会</li><li>信任成本：能直接沟通，中介环节就少一层</li></ul><h3>最小可用路径（不为考试）</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">词汇：只背你行业的高频词 500 个，立刻能读</span></div><div class="step"><span class="step__no">2</span><span class="step__text">阅读：每天 10 分钟读本行业英文文档/资讯，查词即走</span></div><div class="step"><span class="step__no">3</span><span class="step__text">听力：把本来刷的短视频换成英文讲解（同主题）</span></div><div class="step"><span class="step__no">4</span><span class="step__text">输出：每周用英文写 100 字工作笔记，AI 帮你批改</span></div></div><div class="atip">💡 目标是「职业英语」而不是「通用英语」：能读懂行业文档、能写清楚邮件，就已经超过多数人。</div><div class="awarn">⚠️ 报班前先自查动机：语言学习 80% 靠日常接触，任何班都替代不了每天 15 分钟。</div><div class="aquote">英语不是知识，是网线：接上它，你的信息源直接翻倍。</div>`
    },
    {
      id: "self-cert",
      cat: "赚大钱",
      series: "self-invest",
      cover: "assets/img/cover-write.svg",
      date: "11-29",
      read: "3 分钟",
      tags: ["证书", "性价比", "职业"],
      title: "📜 证书的性价比清单：哪些值得考，哪些是安慰剂",
      excerpt: "证书是「入场券」不是「保险箱」：有准入价值的值得考，纯心理安慰的可以省了。",
      bodyHtml: `<p>考证是最容易「用战术勤奋掩盖战略懒惰」的自我投资。判断标准只有一条：这张证在你的目标行业里，是不是入场券或硬门槛。</p><h3>值得投入的三类</h3><ul><li>准入类：行业执业资格（法律、医疗、财会、建筑等），没有证干不了活</li><li>职称类：与体制内、国企、职称评审挂钩的，直接影响收入档位</li><li>技能背书类：目标岗位 JD 里明确写的认证，投简历时的加分项</li></ul><h3>考前的评估动作</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">搜 20 份目标岗位的 JD，数这张证出现的频率</span></div><div class="step"><span class="step__no">2</span><span class="step__text">算总成本：报名费 + 教材 + 备考时间折算的工资</span></div><div class="step"><span class="step__no">3</span><span class="step__text">问一个持证的人：这张证有没有带来过实际机会</span></div><div class="step"><span class="step__no">4</span><span class="step__text">三问过半再报名，否则先攒作品集</span></div></div><h3>低性价比信号</h3><ul><li>宣传语主打「零基础挂靠躺赚」——多数已违规且风险大</li><li>机构比证书本身名气大，官网查不到主管部门备案</li><li>「不过退费」但合同条款苛刻，实为贷款分期话术</li></ul><div class="atip">💡 证书 + 一个真实作品 &gt; 两个证书：作品集是活的证明，证书是纸面门槛，优先补缺的那块。</div><div class="awarn">⚠️ 「挂靠」证书牟利在多数行业属违规行为，风险远大于收益；考证请以执业为目的。</div><div class="aquote">证书回答「你有没有资格」，作品回答「你行不行」——两个问题都要答。</div>`
    },
    {
      id: "self-health",
      cat: "赚大钱",
      series: "self-invest",
      cover: "assets/img/cover-heart.svg",
      date: "11-28",
      read: "3 分钟",
      tags: ["精力管理", "健康", "复利"],
      title: "🔋 精力管理：身体是唯一不能重仓再补的资产",
      excerpt: "收入是流量，健康是本金。这篇讲怎么用最小动作守住本金——与省大钱系列互为表里。",
      bodyHtml: `<p>投资自己清单里最容易被忽略的一项：精力。所有技能、副业、理财动作的执行者都是你的身体。它的特殊性在于：平时不显值钱，出问题时一切清零。</p><h3>三个最小动作</h3><ul><li>睡眠：固定起床时间比固定入睡时间更容易执行，先做这一件</li><li>运动：每周 150 分钟中等强度 + 2 次力量（详见省大钱健身系列）</li><li>体检：每年一次，异常项建立自己的跟踪档案</li></ul><h3>把它变成制度</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">把睡眠时间写进日程，像会议一样不可侵占</span></div><div class="step"><span class="step__no">2</span><span class="step__text">运动绑定已有习惯（午休散步、下班练 20 分钟自重）</span></div><div class="step"><span class="step__no">3</span><span class="step__text">体检报告异常项，每年对比一次趋势</span></div><div class="step"><span class="step__no">4</span><span class="step__text">家庭层面：另一半的作息与健康同样纳入检视</span></div></div><div class="atip">💡 精力管理的隐藏收益：睡够 7 小时的决策质量，胜过熬夜多干的两小时——这是对收入最直接的保护。</div><div class="awarn">⚠️ 长期熬夜、超重、烟酒，是「用本金换流量」的典型行为；本系列后续与省大钱系列会持续展开。</div><div class="aquote">赚大钱的终点是守住大钱：本金包括钱，更包括你自己。</div>`
    }
  ]
};
