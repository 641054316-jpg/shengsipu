/**
 * 集站 Hub · 省大钱系列文章（A：保险配置 / 养生与作息）
 * ------------------------------------------------------------------
 * 正文写在 bodyHtml（超文本）。series: insurance | wellness（见 data/series.js）
 * 写作规范见 docs/content-roadmap.md 与 docs/series-sop.md：
 * 只讲方法与规则、给官方入口、不推销具体产品、不构成投保建议。
 * ------------------------------------------------------------------
 */
window.ARTICLES_SAVE_BIG_A = {
  articles: [
    {
      id: "ins-order",
      cat: "省大钱",
      series: "insurance",
      cover: "assets/img/cover-shield.svg",
      date: "12-12",
      read: "4 分钟",
      tags: ["配置顺序", "入门", "家庭"],
      title: "🛡️ 保险配置顺序：先给谁买、先买什么",
      excerpt: "预算有限时顺序比产品重要：先大人后小孩、先保障后理财、先大风险后小风险。",
      bodyHtml: `<p>买保险最常见的错误是「给孩子买了一堆，大人裸奔」。保险的本质是收入替代：谁倒下对家庭财务冲击最大，谁优先获得保障。</p><h3>三个顺序原则</h3><ul><li>先大人后小孩：大人是家庭收入来源，倒下的损失最大</li><li>先保障后理财：先把医疗重疾意外寿险配齐，再谈年金类产品</li><li>先大风险后小风险：先挡「一次损失几十万」的大病意外，再补小额门诊</li></ul><h3>按顺序落位</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">第一步：医保/社保确认缴上，这是所有商业保险的地基</span></div><div class="step"><span class="step__no">2</span><span class="step__text">第二步：每个家庭成员配百万医疗险，解决大额住院费用</span></div><div class="step"><span class="step__no">3</span><span class="step__text">第三步：家庭经济支柱加重疾险与定期寿险，保额对齐收入与负债</span></div><div class="step"><span class="step__no">4</span><span class="step__text">第四步：补意外险（一年期，几十到一百多元）</span></div><div class="step"><span class="step__no">5</span><span class="step__text">第五步：预算有余再考虑养老年金等储蓄型产品</span></div></div><div class="atip">💡 预算参考：家庭年保费控制在年收入的一成以内，超过这个比例，配置大概率买贵或买重了。</div><div class="awarn">⚠️ 「返还型」「有病赔钱没病返本」的产品保费高出一截，省大钱的第一原则：买消费型，把差价自己存下来。</div><div class="aquote">保险买的是「家不被一次意外击穿」，不是买一份会返本的心安。</div>`
    },
    {
      id: "ins-medical",
      cat: "省大钱",
      series: "insurance",
      cover: "assets/img/cover-shield.svg",
      date: "12-12",
      read: "4 分钟",
      tags: ["百万医疗险", "保证续保", "免赔额"],
      title: "🏥 百万医疗险：几百块撬动几百万，重点看四条",
      excerpt: "这是杠杆最高的保险。但「最高续保到 100 岁」和「保证续保到 100 岁」是两回事。",
      bodyHtml: `<p>百万医疗险解决的是「住院花大钱」：报销住院、手术、特殊门诊等费用，扣除免赔额后按比例赔付。保费低、保额高，是所有成年人第一份该配的商业保险。</p><h3>重点看四条</h3><ul><li>保证续保期：条款写明「保证续保 X 年」才是硬承诺；「可续保到 100 岁」不等于保证续保</li><li>免赔额：常见 1 万（年度），医保报销能否抵扣免赔额各产品不同</li><li>报销范围：是否含社保外用药、质子重离子、外购药</li><li>健康告知：如实填写，决定未来理赔会不会被拒</li></ul><h3>投保动作</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">对照自己的体检报告与就诊史逐条过健康告知</span></div><div class="step"><span class="step__no">2</span><span class="step__text">确认保证续保期与续保费率规则（写入条款的才算）</span></div><div class="step"><span class="step__no">3</span><span class="step__text">看免责清单：既往症、整形、牙科等通常除外</span></div><div class="step"><span class="step__no">4</span><span class="step__text">投保后保存电子保单，告知家人放在哪</span></div></div><div class="atip">💡 医保是底层：先用医保结算，商业医疗险再报剩余部分，报销比例通常更高。</div><div class="awarn">⚠️ 健康告知隐瞒是拒赔第一大原因；拿不准的检查异常，走产品的「智能核保」或人工预核保留痕。</div><div class="aquote">医疗险的价值在「保证续保」三个字，其余条款都是它的注脚。</div>`
    },
    {
      id: "ins-critical",
      cat: "省大钱",
      series: "insurance",
      cover: "assets/img/cover-shield.svg",
      date: "12-11",
      read: "4 分钟",
      tags: ["重疾险", "保额", "消费型"],
      title: "💔 重疾险保额怎么定：3-5 年收入法，别被「30 万起步」带偏",
      excerpt: "重疾险赔的不是医药费（那是医疗险的事），是收入中断的补偿。保额跟着收入走。",
      bodyHtml: `<p>重疾险是给付型：确诊约定疾病一次性赔一笔钱，怎么花自由。它真正的功能是覆盖治疗康复期间「干不了活的收入损失」，所以保额公式是收入，不是医疗费。</p><h3>保额怎么算</h3><ul><li>基础法：3-5 年个人年收入（治疗+康复期普遍按年计）</li><li>家庭法：加上另一半需要陪护的误工损失</li><li>底线法：无论如何不低于 30 万，重疾治疗平均花费摆在那</li></ul><h3>两个选择维度</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">定期 vs 终身：预算有限先保到 70 岁（覆盖收入期），终身版贵一倍以上</span></div><div class="step"><span class="step__no">2</span><span class="step__text">消费型 vs 返还型：消费型保费低一半以上，省下的差价自己定投</span></div><div class="step"><span class="step__no">3</span><span class="step__text">缴费期拉长到 30 年：杠杆更高，还带保费豁免的天然对冲</span></div><div class="step"><span class="step__no">4</span><span class="step__text">先成人后儿童：儿童重疾便宜，但大人的保障优先级更高</span></div></div><div class="atip">💡 同样的预算，保额优先于保障期限：50 万保到 70 岁，胜过 20 万保终身——重疾险是按保额赔的。</div><div class="awarn">⚠️ 轻症赔付比例、高发疾病是否全覆盖（如原位癌），比公司名气更值得比对。</div><div class="aquote">重疾险保额不足，等于雨伞只挡了一半身子：要么加保额，要么它只是安慰。</div>`
    },
    {
      id: "ins-accident",
      cat: "省大钱",
      series: "insurance",
      cover: "assets/img/cover-shield.svg",
      date: "12-11",
      read: "3 分钟",
      tags: ["意外险", "职业类别", "免责"],
      title: "🩹 意外险：一年一百块的保险，重点看免责条款",
      excerpt: "意外险便宜、杠杆高，但争议集中在「什么才算意外」。猝死、个人中毒、高风险运动都有说法。",
      bodyHtml: `<p>意外险赔「外来的、突发的、非本意的、非疾病的」伤害。定义里最容易被忽略的是「非疾病」——很多以为能赔的情况，其实是疾病所致。</p><h3>高频争议场景</h3><ul><li>猝死：多数普通意外险不赔（属疾病），需含「猝死责任」的版本</li><li>食物中毒：个人单人不赔，群体性食物中毒通常可赔</li><li>高风险运动：滑雪、潜水、攀岩常在免责或需专门户外险</li><li>酒驾、违法活动：一律免责</li></ul><h3>投保要点</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">按真实职业类别投保：高危职业投保时未如实申报，理赔会被拒</span></div><div class="step"><span class="step__no">2</span><span class="step__text">看保额构成：意外身故/伤残 + 意外医疗（是否扩展社保外）</span></div><div class="step"><span class="step__no">3</span><span class="step__text">伤残按等级比例赔付，确认保额不是只有「身故才全赔」</span></div><div class="step"><span class="step__no">4</span><span class="step__text">一年期产品到期及时续，换工作后更新职业类别</span></div></div><div class="atip">💡 家庭顶梁柱的意外险保额对齐负债：一百多元撬动一百万，是保险里杠杆最高的品种。</div><div class="awarn">⚠️ 「全车意外额外赔」「航空里程赠险」类营销页面顺手勾选的，往往保额小、范围窄，看清再留。</div><div class="aquote">意外险不贵，贵的是没看清免责条款时的想当然。</div>`
    },
    {
      id: "ins-life",
      cat: "省大钱",
      series: "insurance",
      cover: "assets/img/cover-shield.svg",
      date: "12-10",
      read: "3 分钟",
      tags: ["定期寿险", "负债法"],
      title: "🕴️ 定期寿险：家庭支柱最「自私」也最负责的一份保单",
      excerpt: "赔给家人的钱。保额算法很冷峻：负债 + 孩子成年前的开销 + 父母赡养，减去流动资产。",
      bodyHtml: `<p>寿险身故才赔，自己用不到，受益人是家人。它适合的人群画像非常明确：身上背着房贷、有未成年孩子、父母需要赡养的家庭经济支柱。</p><h3>保额：负债法</h3><ul><li>房贷车贷余额</li><li>孩子到成年每年养育费用 × 年数</li><li>父母赡养的必要储备</li><li>减去：存款、可变现资产；差额即保额目标，常见 100-300 万</li></ul><h3>投保要点</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">选定期：保到 60-70 岁（覆盖负债期与抚养期），保费只有终身型的零头</span></div><div class="step"><span class="step__no">2</span><span class="step__text">夫妻互为受益人，或指定父母/子女，别默认法定（继承手续麻烦）</span></div><div class="step"><span class="step__no">3</span><span class="step__text">健康告知如实填写，吸烟与结节等都会影响核保</span></div><div class="step"><span class="step__no">4</span><span class="step__text">免责条款越少越好，常见三条：故意杀害、犯罪、两年内自杀</span></div></div><div class="atip">💡 预算极其有限时，先定期寿险后重疾险——极端风险下，家人的生活比医疗费更优先。</div><div class="awarn">⚠️ 终身寿险/增额终身寿是储蓄工具，保费贵数倍；先保障后储蓄，别用错工具。</div><div class="aquote">定期寿险是成年人的责任清单：它赔的钱，你自己一分花不到。</div>`
    },
    {
      id: "ins-notice",
      cat: "省大钱",
      series: "insurance",
      cover: "assets/img/cover-shield.svg",
      date: "12-10",
      read: "4 分钟",
      tags: ["健康告知", "两年不可抗辩", "如实"],
      title: "📝 健康告知：问什么答什么，没问的不用说",
      excerpt: "拒赔纠纷的大头都在告知环节。规则其实简单：有问必答、如实回答、没问不答。",
      bodyHtml: `<p>健康告知是投保时的问卷：问你有没有某些疾病或检查异常。它直接构成保险合同的信任基础，也是理赔时保险公司核查的第一站。</p><h3>三条基本原则</h3><ul><li>有问必答：问卷列到的疾病、症状、检查异常，如实在答</li><li>如实回答：以医院诊断与体检报告为准，不凭自我感觉</li><li>没问不答：问卷没提到的既往情况，不必主动展开（有限告知原则）</li></ul><h3>常见疑问的处理</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">体检有结节/息肉但问卷只问「肿瘤」：按字面理解，明确问到的才答</span></div><div class="step"><span class="step__no">2</span><span class="step__text">问卷问「两年内是否住院」：如实填，超过时限的住院不在此问之列</span></div><div class="step"><span class="step__no">3</span><span class="step__text">智能核保不通过：转人工预核保，留下书面结论再投</span></div><div class="step"><span class="step__no">4</span><span class="step__text">告知有出入：申请补充告知，别拖到理赔时变成「未如实告知」</span></div></div><h3>关于「两年不可抗辩」</h3><ul><li>保险法确有两年不可抗辩条款，但它不是「瞒两年就合法」的通行证</li><li>故意隐瞒足以影响承保决定的重大事实，保险公司仍有权拒赔并解除合同</li><li>纠纷案件结论各不相同，唯一稳的路径是投保时就如实</li></ul><div class="atip">💡 投保前把近两年的体检报告翻出来放手边，逐条对照问卷——30 分钟的核对，换来理赔时的理直气壮。</div><div class="awarn">⚠️ 代理人说「不用告知没事」的，保留聊天记录；出问题担责的是投保人不是代理人。</div><div class="aquote">健康告知的技巧只有一条：把「侥幸」从流程里删掉。</div>`
    },
    {
      id: "ins-claim",
      cat: "省大钱",
      series: "insurance",
      cover: "assets/img/cover-shield.svg",
      date: "12-09",
      read: "4 分钟",
      tags: ["理赔", "材料", "12378"],
      title: "🧾 理赔全流程：从报案到到账，材料清单一次备齐",
      excerpt: "理赔没那么玄：报案、交材料、等核定。时效法定，被拒赔还有 12378 维权通道。",
      bodyHtml: `<p>理赔是保险合同里白纸黑字写好的义务。流程标准化程度很高，多数纠纷出在「材料不全」和「告知不符」，而不是公司故意刁难。</p><h3>标准流程与时限</h3><ul><li>报案：出险后尽快（多数条款要求 10 天内），电话/官方 App 均可</li><li>核定：资料齐全后，复杂案件 30 日内核定，达成协议 10 日内赔付</li><li>材料：诊断证明、病历、发票原件、费用清单、身份与银行信息</li></ul><h3>就医时的习惯</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">去合同约定的医院（常见二级及以上公立医院）</span></div><div class="step"><span class="step__no">2</span><span class="step__text">告诉医生完整病史，但避免「以往就有类似症状」这类模糊表述——如实且准确</span></div><div class="step"><span class="step__no">3</span><span class="step__text">保存所有原件：发票、清单、出院小结</span></div><div class="step"><span class="step__no">4</span><span class="step__text">出院即整理一版电子扫描件，防止原件遗失</span></div></div><h3>被拒了怎么办</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">先要书面拒赔通知书，看清引用的条款</span></div><div class="step"><span class="step__no">2</span><span class="step__text">核对是否属于条款争议，收集有利材料申请复核</span></div><div class="step"><span class="step__no">3</span><span class="step__text">向 12378（银行保险消费者投诉维权热线）反映</span></div><div class="step"><span class="step__no">4</span><span class="step__text">仍未解决可走保险纠纷调解或诉讼，时效留意</span></div></div><div class="atip">💡 把全家保单的报案电话和保单号存进手机备忘录并共享给家人——出险时最耽误事的常常是找不到保单。</div><div class="awarn">⚠️ 「全程代办理赔」的第三方收费服务要谨慎：理赔权在你自己手里，官方渠道免费。</div><div class="aquote">理赔不难，难的是出险那天的手忙脚乱。清单思维能救急。</div>`
    },
    {
      id: "ins-audit",
      cat: "省大钱",
      series: "insurance",
      cover: "assets/img/cover-shield.svg",
      date: "12-09",
      read: "3 分钟",
      tags: ["保单体检", "年度", "家庭"],
      title: "🗂️ 家庭保单年度体检：一张表查八项",
      excerpt: "保单不是买完就完。每年花半小时过一遍，失效、重复、缺口一次看清。",
      bodyHtml: `<p>家庭保险配置最常见的问题不是买错产品，是「没人记得买了什么」：缴费卡换卡扣款失败、受益人还是默认、两份意外险重复、孩子出生三年没加保。</p><h3>八项检查</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">效期：每张保单是否有效，长期险扣款卡余额是否充足</span></div><div class="step"><span class="step__no">2</span><span class="step__text">清单：按人列表——医疗/重疾/意外/寿险各有多少保额</span></div><div class="step"><span class="step__no">3</span><span class="step__text">缺口：与「3-5 年收入」对照，谁的名下保障不足</span></div><div class="step"><span class="step__no">4</span><span class="step__text">重复：同责保单（如多份意外）是否重复，留杠杆最高的一份</span></div><div class="step"><span class="step__no">5</span><span class="step__text">受益人：定期寿险与意外险受益人是否明确指定</span></div><div class="step"><span class="step__no">6</span><span class="step__text">信息：职业、住址、手机号是否更新（影响核保与理赔）</span></div><div class="step"><span class="step__no">7</span><span class="step__text">预算：家庭总保费占收入比是否仍在一成内</span></div><div class="step"><span class="step__no">8</span><span class="step__text">归档：电子保单统一存档，纸质件拍照备份，告知家人位置</span></div></div><h3>体检的产出</h3><ul><li>一张家庭保障总表（人 × 险种 × 保额 × 到期日）</li><li>下一年只做 1-3 个动作：补缺口、退重复、改受益人</li></ul><div class="atip">💡 把保单体检和投资再平衡放在同一天（每年第一个周末），财务体检一次做完。</div><div class="awarn">⚠️ 退保要慎重：短期退保退现金价值会亏本金；先算清楚再动，犹豫期内退保全额。</div><div class="aquote">保单的价值，一半在条款里，一半在每年的检视里。</div>`
    },
    {
      id: "well-sleep",
      cat: "省大钱",
      series: "wellness",
      cover: "assets/img/cover-heart.svg",
      date: "12-08",
      read: "4 分钟",
      tags: ["睡眠", "昼夜节律", "咖啡因"],
      title: "😴 睡眠是免费的医生：先固定起床时间，再谈睡够 7 小时",
      excerpt: "睡不好是百病之源。改睡眠不靠意志力，靠三个锚点：起床时间、光照、咖啡因截止线。",
      bodyHtml: `<p>长期睡眠不足与高血压、肥胖、免疫力下降、情绪障碍都有关。好消息是：多数人的睡眠问题不需要吃药，需要的是把节律锚定住。</p><h3>三个锚点</h3><ul><li>起床时间：每天固定（周末偏差不超 1 小时），先锚起床，入睡自然前移</li><li>晨间光照：起床后 1 小时内到窗边或户外 10-15 分钟，校准生物钟</li><li>咖啡因截止线：咖啡因半衰期约 5 小时，下午 2 点后不再摄入</li></ul><h3>两周改法</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">第 1 周：只做一件事——每天同一时间起床并拉窗帘见光</span></div><div class="step"><span class="step__no">2</span><span class="step__text">第 2 周：把睡前一小时设为「低光+无屏」，手机放卧室外充电</span></div><div class="step"><span class="step__no">3</span><span class="step__text">卧床 20 分钟睡不着就起来，有睡意再回床（重建「床=睡觉」的条件反射）</span></div><div class="step"><span class="step__no">4</span><span class="step__text">白天困也不补长觉，午睡控制在 20-30 分钟</span></div></div><div class="atip">💡 卧室温度偏低一点（约 18-22℃）更利于入睡；比昂贵的助眠产品有效得多。</div><div class="awarn">⚠️ 长期打鼾伴呼吸暂停、白天严重嗜睡，去呼吸科/睡眠门诊评估，这是病不是习惯。</div><div class="aquote">睡眠是唯一不能透支后用周末偿还的债。</div>`
    },
    {
      id: "well-diet",
      cat: "省大钱",
      series: "wellness",
      cover: "assets/img/cover-heart.svg",
      date: "12-08",
      read: "3 分钟",
      tags: ["饮食结构", "211 餐盘", "少加工"],
      title: "🍽️ 不节食的饮食法：211 餐盘，一眼判断一顿饭",
      excerpt: "不需要算卡路里。看盘子里蔬菜、蛋白、主食的比例，就能把饮食结构纠回来。",
      bodyHtml: `<p>慢性病预防的关键在「结构」而不是「某一顿的克制」。211 餐盘法是最省认知成本的口径：每餐 2 拳蔬菜 + 1 拳蛋白质 + 1 拳主食。</p><h3>211 怎么摆</h3><ul><li>蔬菜 2 拳：深色占一半，土豆南瓜算主食不算菜</li><li>蛋白 1 拳：鱼禽蛋豆优先，红肉适量，加工肉制品少</li><li>主食 1 拳：全谷物杂豆占三分之一以上，粗细搭配</li><li>烹调：蒸煮炖优先，每日油 25-30 克、盐 5 克以内</li></ul><h3>外食改造三招</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">点菜按「一荤一半荤两素」配比，主食换杂粮</span></div><div class="step"><span class="step__no">2</span><span class="step__text">汤汁不拌饭（盐油大本营），先吃菜再吃肉最后主食</span></div><div class="step"><span class="step__no">3</span><span class="step__text">含糖饮料换成水/无糖茶，这一条性价比超过所有补剂</span></div></div><div class="atip">💡 「少加工食品」比任何单一营养素理论都可靠：配料表越短，越接近食物本来的样子。</div><div class="awarn">⚠️ 不吃主食、极低热量节食的减重法复胖率高且伤代谢；结构与总量平稳下降才是可持续路径。</div><div class="aquote">最好的饮食法，是你能坚持十年的那一种。</div>`
    },
    {
      id: "well-smoke",
      cat: "省大钱",
      series: "wellness",
      cover: "assets/img/cover-heart.svg",
      date: "12-07",
      read: "4 分钟",
      tags: ["戒烟", "1 类致癌物", "12320"],
      title: "🚭 戒烟：唯一「现在戒、马上受益」的健康决定",
      excerpt: "烟草是明确的一类致癌物。戒烟 20 分钟后身体就开始恢复——这条收益曲线没有别的健康投资可比。",
      bodyHtml: `<p>吸烟与肺癌、心血管疾病、慢阻肺的关联是医学共识。戒烟的收益曲线也极陡：20 分钟血压心率回落，1 年冠心病风险减半，戒烟任何时候开始都不晚。</p><h3>戒断的真实曲线</h3><ul><li>最难是前 2 周：戒断反应（烦躁、注意力差）在 72 小时达到峰值</li><li>第 3-8 周：场景性渴求减少，体重可能小增（提前准备无糖零食）</li><li>3 个月后：习惯性渴求明显减弱，一年后复吸风险大幅下降</li></ul><h3>提高成功率的准备</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">定一个戒烟日，提前清空烟具，告诉身边人</span></div><div class="step"><span class="step__no">2</span><span class="step__text">识别自己的高危场景（饭后、开车、压力），各备一个替代动作</span></div><div class="step"><span class="step__no">3</span><span class="step__text">用官方资源：12320 卫生热线提供戒烟咨询，各地医院有戒烟门诊</span></div><div class="step"><span class="step__no">4</span><span class="step__text">烟瘾较重者咨询医生：尼古丁替代疗法与处方药物可显著提高成功率</span></div></div><div class="atip">💡 算钱给自己看：一天一包 20 元，一年 7300 元，十年 7 万多——戒烟同时是一笔理财。</div><div class="awarn">⚠️ 「减量戒烟」「电子烟过渡」的长期成功率并不高，且电子烟同样含尼古丁依赖问题；目标直接定为完全戒断。</div><div class="aquote">戒烟不是放弃一个乐趣，是取回被抵押的健康与自由。</div>`
    },
    {
      id: "well-alcohol",
      cat: "省大钱",
      series: "wellness",
      cover: "assets/img/cover-heart.svg",
      date: "12-07",
      read: "3 分钟",
      tags: ["饮酒", "共识", "应酬"],
      title: "🍷 关于喝酒的三个更新：没有「适量有益」，只有风险递增",
      excerpt: "过去流传「少量红酒护心」，近年大样本研究已不支持。喝多少算安全？共识是：越少越好，不喝最好。",
      bodyHtml: `<p>国际癌症研究机构把酒精列为 1 类致癌物。关于「适量饮酒有益健康」的说法，近年的大规模研究基本给出了否定结论：所谓保护效应在剔除混杂因素后大幅缩水。</p><h3>常识更新</h3><ul><li>酒精没有「健康剂量」：风险随摄入量上升，不存在安全下限的说法</li><li>脸红不是能喝，是乙醛代谢慢——这类人喝酒风险更高</li><li>「红酒多酚」的益处，吃葡萄就能获得，不需要酒精这个载体</li></ul><h3>现实策略（必须喝的场合）</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">先吃再喝，绝对空腹伤胃且吸收快</span></div><div class="step"><span class="step__no">2</span><span class="step__text">控制总量、放慢速度，多喝水稀释节奏</span></div><div class="step"><span class="step__no">3</span><span class="step__text">不开车——这是底线不是建议</span></div><div class="step"><span class="step__no">4</span><span class="step__text">把「下周有个应酬」变成「下月才有一次应酬」，降频比争论剂量有用</span></div></div><div class="atip">💡 拒酒话术就一句：「在吃药。」既真实（很多人在吃）又无解释成本。</div><div class="awarn">⚠️ 头孢类等药物与酒精相互作用可致命；服药期间滴酒不沾。</div><div class="aquote">酒桌文化在变，身体的规则不变：它只认剂量。</div>`
    },
    {
      id: "well-stress",
      cat: "省大钱",
      series: "wellness",
      cover: "assets/img/cover-heart.svg",
      date: "12-06",
      read: "3 分钟",
      tags: ["压力", "情绪", "求助"],
      title: "🧠 压力不是靠扛的：三件日常工具 + 两个求助信号",
      excerpt: "长期压力会变成血压、失眠和免疫问题。日常有工具，坏情绪有就医红线。",
      bodyHtml: `<p>压力本身是正常的生理反应，问题在于「长期没有出口」。管理压力不靠鸡汤，靠可执行的日常工具，以及知道什么时候该求助。</p><h3>三个日常工具</h3><ul><li>运动：最被低估的抗焦虑手段，每周 150 分钟就有效（见健身系列）</li><li>社交：每周一次面对面聊天，强于刷两小时手机</li><li>呼吸练习：紧张时 4 秒吸气、6 秒呼气，循环 2 分钟，生理上确实在降心率</li></ul><h3>两个求助信号</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">持续两周以上：情绪低落、兴趣丧失、睡眠食欲明显改变——去精神科/心理科，这是病，可以治</span></div><div class="step"><span class="step__no">2</span><span class="step__text">出现自伤念头——立即告诉家人并就医，或拨打心理援助热线（12356）</span></div></div><h3>给压力做减法</h3><ul><li>写下压力源，分成「能改」与「不能改」两栏，只对第一栏行动</li><li>能改的，拆成最小一步本周就做；不能改的，练习课题分离</li><li>睡眠和运动先恢复，它们是情绪的地基</li></ul><div class="atip">💡 把「我很好」换成「我最近有点累」，向家人开口求助的门槛会低很多。</div><div class="awarn">⚠️ 借酒压情绪、报复性熬夜刷手机是「以透支止渴」，短期有效长期加深问题。</div><div class="aquote">求助不是软弱，是把专业的事交给专业的人。</div>`
    },
    {
      id: "well-checkup",
      cat: "省大钱",
      series: "wellness",
      cover: "assets/img/cover-heart.svg",
      date: "12-06",
      read: "4 分钟",
      tags: ["体检", "异常项", "家族史"],
      title: "🩺 体检怎么查才不白查：按年龄和家族史加项",
      excerpt: "套餐体检常常漏关键项。基础 + 年龄项 + 家族史项，三层搭出来才是自己的体检。",
      bodyHtml: `<p>体检的意义不在「查过了」，在于「该查的查了、异常的追踪了」。普通人按三层搭自己的体检单，比买最贵的套餐更有效。</p><h3>三层结构</h3><ul><li>基础层（成人每年）：血压、血常规、尿常规、肝肾功能、血糖血脂、腹部超声、心电图</li><li>年龄层：40 岁起加低剂量螺旋 CT（吸烟史）或胸片评估、胃肠镜按医嘱、女性乳腺与宫颈筛查、男性前列腺相关</li><li>家族史层：直系亲属相关病史对应的专项（如家族胃肠癌史提胃肠镜起点）</li></ul><h3>体检的正确打开方式</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">查前整理家族史与既往异常项，列成单子带去</span></div><div class="step"><span class="step__no">2</span><span class="step__text">查后建立「异常项档案」：结节、囊肿、息肉、指标偏高逐项记录大小与随访建议</span></div><div class="step"><span class="step__no">3</span><span class="step__text">每年对比：大了？变了？还是稳定？——趋势比单次数值重要</span></div><div class="step"><span class="step__no">4</span><span class="step__text">按报告建议的复查间隔执行，别把「建议复查」看完就忘</span></div></div><div class="atip">💡 体检报告别看完就扔：建个相册专门存报告页，医生看到趋势图会给出完全不同的建议。</div><div class="awarn">⚠️ 肿瘤标志物轻度升高不等于患癌（炎症也会影响）；但报告写的「建议进一步检查」，请一定去。</div><div class="aquote">体检的钱不是买安心，是买一张自己的身体趋势图。</div>`
    },
    {
      id: "well-vaccine",
      cat: "省大钱",
      series: "wellness",
      cover: "assets/img/cover-heart.svg",
      date: "12-05",
      read: "3 分钟",
      tags: ["疫苗", "预防", "社区接种"],
      title: "💉 成人也需要疫苗：流感、HPV、肺炎、乙肝的补种逻辑",
      excerpt: "疫苗不是儿童的专利。按人群补种几支关键疫苗，是性价比极高的疾病预防。",
      bodyHtml: `<p>成年人对疫苗的印象大多停在小时候。实际上流感、HPV、肺炎球菌、乙肝、带状疱疹等，按人群与年龄各有推荐，接种点就在社区。</p><h3>按人群对号</h3><ul><li>流感：推荐每年接种（孕妇、老人、慢病人群、医护优先），最好在当地流行季前</li><li>HPV：适龄女性尽早接种，九价/四价/二价按年龄与供应选择，接种不替代筛查</li><li>肺炎球菌：60 岁以上及慢病人群按医嘱</li><li>乙肝：抗体消失者补种（查两对半后决定）</li></ul><h3>接种路径</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">查当地社区卫生服务中心公众号，看疫苗目录与预约方式</span></div><div class="step"><span class="step__no">2</span><span class="step__text">HPV 等紧俏疫苗先约等待，期间照常做相应癌症筛查</span></div><div class="step"><span class="step__no">3</span><span class="step__text">接种前告知健康状况与过敏史，留观 30 分钟再走</span></div><div class="step"><span class="step__no">4</span><span class="step__text">把全家人的接种记录拍照归档，与体检档案放一起</span></div></div><div class="atip">💡 给老人送健康，一张流感疫苗 + 肺炎疫苗的接种预约，比保健品实在得多。</div><div class="awarn">⚠️ 接种不能替代筛查与治疗；HPV 疫苗打了，宫颈癌筛查照常按年龄做。</div><div class="aquote">预防医学的账最划算：一支疫苗的钱，挡的是一次住院的零头。</div>`
    }
  ]
};
