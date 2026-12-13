/**
 * 集站 Hub · 省大钱系列文章（B：锻炼健身 / 有害习惯与食品）
 * ------------------------------------------------------------------
 * 正文写在 bodyHtml（超文本）。series: fitness | harmful（见 data/series.js）
 * 写作规范见 docs/content-roadmap.md 与 docs/series-sop.md：
 * 健康内容遵循「风险认知 - 最小动作 - 就医红线」骨架，不吓人也不轻描淡写；
 * 涉及疾病的表述以科普与就医引导为限。
 * ------------------------------------------------------------------
 */
window.ARTICLES_SAVE_BIG_B = {
  articles: [
    {
      id: "fit-standard",
      cat: "省大钱",
      series: "fitness",
      cover: "assets/img/cover-heart.svg",
      date: "12-04",
      read: "4 分钟",
      tags: ["运动量标准", "WHO", "碎片化"],
      title: "🏋️ 运动量的国家标准：每周 150 分钟 + 两次力量",
      excerpt: "世卫组织与国内指南口径一致：有氧加力量，是健康的两条腿。碎片时间同样有效。",
      bodyHtml: `<p>运动首先是剂量问题。世界卫生组织与我国全民健身指南的方向一致：成年人每周 150-300 分钟中等强度有氧，或 75-150 分钟高强度，再加上每周至少 2 次覆盖大肌群的力量练习。</p><h3>中等强度怎么判断</h3><ul><li>说话测试：能正常说话但唱不了歌，大约就是中等强度</li><li>心率粗算：（220 − 年龄）× 60%~70% 的区间</li><li>快走、慢跑、骑车、广场舞、游泳都算有效有氧</li></ul><h3>碎片化同样有效</h3><ul><li>3 次 10 分钟 ≈ 1 次 30 分钟，累计即可</li><li>从久坐到「动起来」的这段收益最大，不必追求一开始就标准</li><li>通勤快走、午休爬楼都计入总量</li></ul><h3>一张周模板</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">周一、二、四、六：各 30 分钟快走或慢跑（可拆成两段）</span></div><div class="step"><span class="step__no">2</span><span class="step__text">周三、周日：各 20 分钟自重力量（见力量训练篇）</span></div><div class="step"><span class="step__no">3</span><span class="step__text">每周总时长比上一周增加不超过 10%</span></div><div class="step"><span class="step__no">4</span><span class="step__text">8 周后按体感与数据调整节奏</span></div></div><div class="atip">💡 把 150 分钟摊进通勤：提前一站下车加午休 15 分钟，大半指标就完成了。</div><div class="awarn">⚠️ 平时不动、周末突然高强度（「周末勇士」模式）是心血管事件的高发模式；长期不动或有慢病，先从走开始并咨询医生。</div><div class="aquote">运动是少数「剂量越大副作用越小」的药——前提是循序渐进。</div>`
    },
    {
      id: "fit-zero",
      cat: "省大钱",
      series: "fitness",
      cover: "assets/img/cover-heart.svg",
      date: "12-12",
      read: "3 分钟",
      tags: ["入门", "快走", "第一周"],
      title: "🚶 从零开始的第一周：走路是最被低估的运动",
      excerpt: "多数人卡在「开始」而不是「强度」。第一周只有一个目标：让身体记住每天都动。",
      bodyHtml: `<p>从零开始的最佳起点不是跑步也不是撸铁，是快走：关节压力小、没有学习成本、随时可做。把第一周的目标定为「建立习惯」，强度其次。</p><h3>第一周计划</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">每天 20 分钟快走，可以拆成两个 10 分钟</span></div><div class="step"><span class="step__no">2</span><span class="step__text">走前慢走 3 分钟热身，走后慢走 3 分钟放松</span></div><div class="step"><span class="step__no">3</span><span class="step__text">步数只作参考，不设执念；完成时长就算达成</span></div><div class="step"><span class="step__no">4</span><span class="step__text">周日休息日随意散步，不做要求</span></div></div><h3>装备最小集</h3><ul><li>一双合脚的缓震运动鞋是唯一刚需</li><li>衣服透气舒适即可，不必买速干套装</li><li>记录用手机自带的健康 App 就够</li></ul><div class="atip">💡 固定时间段（如下班后）比固定步数更容易养成；路线固定还能省掉每天的决策成本。</div><div class="awarn">⚠️ 足底、膝盖出现锐痛立即停走并就医，不要用「坚持」硬扛；夜跑注意反光装备与路线照明。</div><div class="aquote">第一周的目标不是变瘦，是让「我是个每天运动的人」这个身份先落地。</div>`
    },
    {
      id: "fit-strength",
      cat: "省大钱",
      series: "fitness",
      cover: "assets/img/cover-heart.svg",
      date: "12-03",
      read: "4 分钟",
      tags: ["力量训练", "肌少症", "自重"],
      title: "💪 力量训练是长寿刚需：肌少症比肥胖更值得警惕",
      excerpt: "30 岁后肌肉量逐年流失，直接关联跌倒、骨折与代谢。每周两次、每次 20 分钟就能开始存这笔本钱。",
      bodyHtml: `<p>30 岁以后肌肉量以每年约百分之一的速度流失，久坐人群更快。肌肉量下降（肌少症）直接关联跌倒骨折、代谢下降与失能风险。力量训练不是练块头，是往「老了能自理」这个账户里存钱。</p><h3>自重入门清单（无需器械）</h3><ul><li>深蹲（可坐椅子辅助起降）</li><li>俯卧撑（跪姿是标准降阶）</li><li>臀桥、平板支撑</li><li>弹力带划船——一根弹力带百元以内，覆盖上肢</li></ul><h3>每周两次 20 分钟模板</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">热身 3 分钟（原地踏步加关节活动）</span></div><div class="step"><span class="step__no">2</span><span class="step__text">深蹲 3 组 × 10 次</span></div><div class="step"><span class="step__no">3</span><span class="step__text">俯卧撑 3 组 ×「力竭前 2 次」的个数</span></div><div class="step"><span class="step__no">4</span><span class="step__text">臀桥 3 组 × 12 次，平板支撑 3 组 × 30 秒</span></div><div class="step"><span class="step__no">5</span><span class="step__text">组间休息 60-90 秒，全程自然呼吸不憋气</span></div></div><h3>渐进原则</h3><ul><li>每周加 1-2 次数或加 1 组，不跳级</li><li>动作质量永远优先于次数</li><li>同一肌群之间间隔 48 小时再练</li></ul><div class="atip">💡 练后 48 小时的酸痛是正常反应，轻度活动（散步）比完全躺着恢复更快。</div><div class="awarn">⚠️ 血压未控制、腰椎急性疼痛期人群先做医疗评估再练；憋气发力对血压冲击大，初学者保持自然呼吸。</div><div class="aquote">肌肉是老年生活质量的存款：每周两次，定期存入。</div>`
    },
    {
      id: "fit-run",
      cat: "省大钱",
      series: "fitness",
      cover: "assets/img/cover-heart.svg",
      date: "12-03",
      read: "4 分钟",
      tags: ["跑步入门", "走跑结合", "护膝"],
      title: "🏃 跑步入门：走跑结合八周计划，别信「跑步毁膝」",
      excerpt: "研究结论与流言相反：业余跑者的关节炎发生率低于久坐人群。真正伤膝的是冒进的跑量。",
      bodyHtml: `<p>「跑步毁膝盖」流传很广，但大样本研究的结论相反：规律业余跑者的膝关节炎发生率低于久坐人群。伤膝的从来不是跑步本身，是体重基数大还冒进加量。</p><h3>走跑结合八周</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">第 1-2 周：跑 1 分钟、走 2 分钟，循环 7 组</span></div><div class="step"><span class="step__no">2</span><span class="step__text">第 3-4 周：跑 2 分钟、走 1 分钟，循环 7 组</span></div><div class="step"><span class="step__no">3</span><span class="step__text">第 5-6 周：跑 5 分钟、走 1 分钟，循环 4 组</span></div><div class="step"><span class="step__no">4</span><span class="step__text">第 7-8 周：连续慢跑 20-30 分钟</span></div><div class="step"><span class="step__no">5</span><span class="step__text">每周 3 次，隔天跑，给恢复留时间</span></div></div><h3>三个保命原则</h3><ul><li>配速以「能完整说一句话」为准，喘到说不了话就是太快</li><li>周跑量增幅不超过 10%</li><li>疼痛跨过「第二天还疼」这条线，下一档退回去</li></ul><div class="atip">💡 把步频提到每分钟 170-180，小步幅高频比大跨步安全，同等配速下膝盖冲击更小。</div><div class="awarn">⚠️ 出现胸闷、眩晕、心悸立即停止；35 岁以上长期久坐者开始跑步前建议做一次心血管评估；夜跑穿反光装备。</div><div class="aquote">跑步的进步不在跑的那天，在恢复的那天。</div>`
    },
    {
      id: "fit-gym",
      cat: "省大钱",
      series: "fitness",
      cover: "assets/img/cover-vip.svg",
      date: "12-02",
      read: "4 分钟",
      tags: ["健身房", "私教", "年卡避坑"],
      title: "🎫 健身房与私教避坑：年卡、捆绑课与退卡条款",
      excerpt: "销售的每句话都指向「当场办年卡」。先看懂商业模式，再决定掏多少钱。",
      bodyHtml: `<p>健身房的定价建立在「多数人办卡后很少来」之上。年卡的真实价格 = 卡价 ÷ 你实际会去的次数。把这笔账算在前面，就识破大半话术。</p><h3>常见套路与拆解</h3><ul><li>「年卡折算每天不到 X 元」——按你真实频率折算月成本，不是按 365 天</li><li>「买 100 节私教送 30」——先买 10 节验证教练水平，值再续</li><li>「今天特价明天恢复原价」——标准压力话术，好价格不会只存在一天</li></ul><h3>签约前四查</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">查运营年限与本地口碑评价，新店跑路风险高</span></div><div class="step"><span class="step__no">2</span><span class="step__text">查教练资质证书编号（国职、ACE、NSCA 等可核验）</span></div><div class="step"><span class="step__no">3</span><span class="step__text">查合同退卡与转让条款：搬迁、闭店怎么退款，白纸黑字</span></div><div class="step"><span class="step__no">4</span><span class="step__text">查能否先买月卡或次卡体验，能就不买年卡</span></div></div><h3>更省的替代方案</h3><ul><li>新手前三个月：自重加弹力带加跑步，成本接近零</li><li>社区健身中心、高校场馆按次付费</li><li>线上免费跟练资源足够撑过入门期</li></ul><div class="atip">💡 判断教练好坏的三问：是否先评估你的体态与目标、是否记录训练数据、是否给你回家作业。只会推销课时的，换人。</div><div class="awarn">⚠️ 大额预付年卡有闭店跑路风险；单笔尽量控制在小额周期卡，保留合同与付款凭证。</div><div class="aquote">健身卡买的是频率，不是心理安慰——按实际到店率算才是真实价格。</div>`
    },
    {
      id: "fit-injury",
      cat: "省大钱",
      series: "fitness",
      cover: "assets/img/cover-heart.svg",
      date: "12-02",
      read: "4 分钟",
      tags: ["损伤", "疼痛分级", "急处理"],
      title: "🩹 运动损伤分级处理：什么疼能继续，什么疼必须停",
      excerpt: "现代康复的原则是「分级加渐进」，不是一刀切静养。分清三种疼，小伤才不会拖成大伤。",
      bodyHtml: `<p>运动损伤处理早已不是「受伤就完全静养」。分级判断加无痛范围内的渐进活动，恢复更快也更安全。前提是先学会分辨疼痛的类型。</p><h3>三种疼分级</h3><ul><li>酸胀：练后 24-48 小时出现、双侧对称——正常反应，可继续轻量活动</li><li>尖锐痛：动作中突然出现、集中在某一点——立即停止该动作</li><li>静息痛、夜间痛、肿胀发热——就医，不要再练</li></ul><h3>急性扭挫伤早期处理</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">立即停止运动，保护受伤部位不再受力</span></div><div class="step"><span class="step__no">2</span><span class="step__text">在无痛范围内尽早开始轻微活动，代替长期完全制动</span></div><div class="step"><span class="step__no">3</span><span class="step__text">48 小时内可间断冰敷缓解肿痛（每次 15-20 分钟，隔毛巾）</span></div><div class="step"><span class="step__no">4</span><span class="step__text">弹性加压包扎，抬高患肢</span></div><div class="step"><span class="step__no">5</span><span class="step__text">48-72 小时无好转或肿痛加重，就医检查</span></div></div><h3>预防三件套</h3><ul><li>热身 5-10 分钟，以动态动作为主</li><li>重量与幅度渐进，不模仿他人总量</li><li>大重量配保护：护具、同伴保护或深蹲架</li></ul><div class="atip">💡 「完全休息一周」常让组织与力量同步退化；在无痛范围内保持活动恢复更快——程度拿不准，挂康复科。</div><div class="awarn">⚠️ 头部撞击后出现呕吐或意识模糊、疑似骨折畸形、胸痛气促：立即急诊，不要在家观察等待。</div><div class="aquote">酸胀是数据，锐痛是警报：读懂它，别硬扛也别恐慌。</div>`
    },
    {
      id: "fit-habit",
      cat: "省大钱",
      series: "fitness",
      cover: "assets/img/cover-grid.svg",
      date: "12-01",
      read: "3 分钟",
      tags: ["习惯", "最低剂量", "记录"],
      title: "🔁 让运动像刷牙：习惯绑定的四个开关",
      excerpt: "坚持不下来的人缺的不是毅力，是系统。四个行为学开关，比鸡汤可靠。",
      bodyHtml: `<p>运动中断的人不是不够自律，是系统没搭好。行为科学里让习惯「自动发生」的开关就四个，全部可以在一周内装上。</p><h3>四个开关</h3><ul><li>最低剂量：把底线降到「5 分钟」，状态再差也保得住连续性</li><li>习惯绑定：把运动挂在已有习惯后面（下班进门 → 换鞋 → 走 20 分钟）</li><li>环境设计：运动鞋放门口，弹力带挂在显眼处</li><li>即时记录：日历打勾，连续感本身就是奖励</li></ul><h3>两周启动实验</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">选一项最低成本运动：快走或自重</span></div><div class="step"><span class="step__no">2</span><span class="step__text">只承诺两周，不谈三个月大计划</span></div><div class="step"><span class="step__no">3</span><span class="step__text">每天完成即打勾，允许使用 5 分钟最低剂量</span></div><div class="step"><span class="step__no">4</span><span class="step__text">第 14 天复盘：哪个时间段成功率最高，下一轮复制它</span></div></div><h3>记录工具</h3><ul><li>手机自带健康与运动功能足够用</li><li>应用商店可搜运动记录类 App（选官方开发者），数据自己留档</li><li>别被「连续打卡焦虑」绑架：断一天不是失败</li></ul><div class="atip">💡 错过一天不是失败，「连续错过两天」才是警报——第二次别断。</div><div class="awarn">⚠️ 别用「今天吃多了所以罚练两小时」惩罚自己；运动与饮食不是账本互抵关系。</div><div class="aquote">习惯的复利公式：最低剂量 × 不间断 × 时间。</div>`
    },
    {
      id: "harm-label",
      cat: "省大钱",
      series: "harmful",
      cover: "assets/img/cover-food.svg",
      date: "12-01",
      read: "3 分钟",
      tags: ["配料表", "营养标签", "判读"],
      title: "🧾 配料表三秒判读法：排位、NRV、糖的化名",
      excerpt: "包装正面是广告，背面小字才是事实。读懂三件事，能过滤大半不健康的包装食品。",
      bodyHtml: `<p>配料表与营养成分表是国家强制要求标注的信息，比任何广告词都可信。掌握三个判读点，超市货架上的选择难题会少一大半。</p><h3>三秒判读法</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">看排位：配料按含量降序排列，白砂糖、果葡糖浆排进前三的放回货架</span></div><div class="step"><span class="step__no">2</span><span class="step__text">看钠：营养成分表里「钠」的 NRV%，单份接近或超过 30% 的慎买</span></div><div class="step"><span class="step__no">3</span><span class="step__text">看长度：配料表超过一屏的深加工食品，降低购买频次</span></div></div><h3>糖的化名清单</h3><ul><li>白砂糖、果葡糖浆、玉米糖浆、麦芽糖浆</li><li>蜂蜜、浓缩果汁、结晶果糖——同样都算添加糖</li><li>「无蔗糖」不等于无糖，可能换了葡萄糖浆</li></ul><div class="atip">💡 「儿童食品」「零添加」「无蔗糖」是营销词，不是健康认证；判断只看配料表本身。</div><div class="awarn">⚠️ 营养成分表默认按每 100 克标注；遇到「每份 15 克」的先换算再判断——这是常见的数字游戏。</div><div class="aquote">包装正面的话是广告，背面的小字才是事实。</div>`
    },
    {
      id: "harm-transfat",
      cat: "省大钱",
      series: "harmful",
      cover: "assets/img/cover-food.svg",
      date: "11-30",
      read: "3 分钟",
      tags: ["反式脂肪", "氢化油", "标签漏洞"],
      title: "🧪 反式脂肪：标着 0 也可能没归零，认名字最可靠",
      excerpt: "它对心血管的伤害证据充分，而标签上「0 反式脂肪」有合法的漏洞——认配料表里的名字最保险。",
      bodyHtml: `<p>反式脂肪会升高坏胆固醇、降低好胆固醇，与心血管疾病的关联证据充分。麻烦在于：按现行标签规则，每 100 克含量不超过 0.3 克就可以标注为「0」。</p><h3>标 0 的漏洞</h3><ul><li>「0 反式脂肪」是合规表述，不代表一点没有</li><li>三份「标 0」的食品叠加，摄入量可能并不低</li><li>判断要回到配料表，而不是标签正面的大字</li></ul><h3>认名字比认标签可靠</h3><ul><li>氢化植物油、部分氢化油</li><li>植脂末、奶精、植物奶油、人造奶油、人造黄油</li><li>代可可脂、起酥油</li></ul><h3>常见藏身处</h3><ul><li>奶茶里的植脂末、植脂奶油蛋糕</li><li>夹心饼干、酥点、代可可脂巧克力</li><li>反复油炸的速食与街边炸物</li></ul><div class="atip">💡 同类产品横比配料表：选真奶油、真牛奶的版本，价差往往没有想象中大。</div><div class="awarn">⚠️ 家庭层面最有效的动作是少买深度加工的酥脆甜食品——它们同时是反式脂肪、糖、盐的重灾区。</div><div class="aquote">「标 0」是合规表述不是承诺，配料表里的名字才是真相。</div>`
    },
    {
      id: "harm-sugar",
      cat: "省大钱",
      series: "harmful",
      cover: "assets/img/cover-food.svg",
      date: "11-30",
      read: "3 分钟",
      tags: ["添加糖", "含糖饮料", "限量"],
      title: "🍭 隐形糖：一天 25 克，一瓶饮料就到顶",
      excerpt: "添加糖建议每天不超过 50 克、最好 25 克以内。一瓶含糖饮料常常就占满额度。",
      bodyHtml: `<p>《中国居民膳食指南》建议添加糖每日不超过 50 克，最好控制在 25 克以内。一瓶 500 毫升的含糖饮料含糖常在 40-50 克——一瓶就用完了全天的理想额度。</p><h3>液体糖为什么最糟</h3><ul><li>不占胃容量、不产生饱腹感，容易天天喝</li><li>果糖过量与脂肪肝、尿酸升高相关</li><li>「喝着不甜」的酸奶饮品、乳酸菌饮料同样是糖大户</li></ul><h3>三步减糖</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">含糖饮料换成无糖茶、气泡水或白水——这是收益最大的一步</span></div><div class="step"><span class="step__no">2</span><span class="step__text">酸奶选无糖的，加水果自己调味</span></div><div class="step"><span class="step__no">3</span><span class="step__text">看营养成分表与配料表的糖化名（见判读篇），买前心里有数</span></div></div><h3>代糖的常识</h3><ul><li>合规使用的代糖（赤藓糖醇、阿斯巴甜等）在限量内是安全选项</li><li>但「无糖」不是「随便喝」的许可，长期依赖甜味不利于口味重塑</li><li>目标是让味觉回到低甜度区间，而不是找完美替代品</li></ul><div class="atip">💡 把家里的含糖饮料从「日常水」降级为「偶尔喝」，是最容易执行的减糖动作。</div><div class="awarn">⚠️ 果汁不等于水果：榨汁损失纤维、糖吸收更快；直接吃水果，每天半斤到一斤。</div><div class="aquote">减糖先减「喝的糖」，这是收益与成本比最高的一步。</div>`
    },
    {
      id: "harm-salt",
      cat: "省大钱",
      series: "harmful",
      cover: "assets/img/cover-food.svg",
      date: "11-29",
      read: "3 分钟",
      tags: ["盐", "钠", "高血压"],
      title: "🧂 隐形盐：不是咸才有钠，挂面和酱料是大户",
      excerpt: "每天盐 5 克以内是指南口径，多数人吃到接近两倍。血压是盐的长期账单。",
      bodyHtml: `<p>高盐与高血压的关联明确，而高血压是心脑血管疾病最大的可控因素之一。膳食指南建议每天盐 5 克以内，多数人的实际摄入接近两倍——问题主要出在「看不见的盐」。</p><h3>钠盐换算</h3><ul><li>1 克盐 ≈ 400 毫克钠；反过来 1 克钠 ≈ 2.5 克盐</li><li>营养成分表看「钠」的 NRV%，单份超过 30% 就不算低</li><li>「不咸」不等于「低钠」，甜味会掩盖咸味</li></ul><h3>隐形盐大户</h3><ul><li>挂面、切面（制作工艺加盐）、速冻食品</li><li>酱油、豆瓣酱、蚝油与各种蘸料</li><li>咸菜腐乳、话梅蜜饯类零食、加工肉、外卖汤底</li></ul><h3>减盐不减味</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">起锅前放盐代替早放，同样咸度用盐更少</span></div><div class="step"><span class="step__no">2</span><span class="step__text">用醋、柠檬、香料替代部分咸味</span></div><div class="step"><span class="step__no">3</span><span class="step__text">选减盐酱油并控制总量，而不是换了牌子继续倒</span></div><div class="step"><span class="step__no">4</span><span class="step__text">面汤、泡面汤、火锅汤底少喝——那是盐的浓缩液</span></div></div><div class="atip">💡 用 2 克规格的限盐勺做一周，手感就建立起来了；点外卖备注「少盐」真的有效。</div><div class="awarn">⚠️ 低钠盐以钾代钠，对多数人更健康，但肾功能不全、服用保钾利尿剂的人需遵医嘱再用。</div><div class="aquote">血压是盐的长期账单：每天少一克，十年后见分晓。</div>`
    },
    {
      id: "harm-carcinogen",
      cat: "省大钱",
      series: "harmful",
      cover: "assets/img/cover-shield.svg",
      date: "11-29",
      read: "4 分钟",
      tags: ["1 类致癌物", "IARC", "防癌"],
      title: "⚠️ 1 类致癌物清单生活版：证据等级 ≠ 触碰即癌",
      excerpt: "「1 类」指致癌证据充分，不是「碰一点就得癌」。清单里大多数，日常可以直接远离。",
      bodyHtml: `<p>「1 类致癌物」是国际癌症研究机构（IARC）的证据分级：对人类致癌性证据充分。它说的是证据强度，不是风险大小——但清单里的大多数行为，本来就该远离。</p><h3>生活中的 1 类致癌物（节选）</h3><ul><li>烟草（含二手烟）、酒精与其代谢物乙醛、槟榔</li><li>黄曲霉毒素、加工肉制品、中式咸鱼</li><li>幽门螺杆菌（感染）、高危型 HPV（感染）</li><li>电离辐射、室外空气污染（长期暴露）</li></ul><h3>对应的日常动作</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">烟、酒、槟榔：戒断是唯一正解（戒烟见养生系列）</span></div><div class="step"><span class="step__no">2</span><span class="step__text">黄曲霉毒素：霉变粮食坚果整包丢弃，砧板木筷定期更换并保持干燥</span></div><div class="step"><span class="step__no">3</span><span class="step__text">加工肉与咸鱼：降频为「偶尔」，不当日常蛋白来源</span></div><div class="step"><span class="step__no">4</span><span class="step__text">感染因素：体检安排一次幽门螺杆菌检测；HPV 疫苗与筛查并行</span></div></div><h3>正确理解剂量与概率</h3><ul><li>风险 = 剂量 × 时间 × 个体易感性</li><li>远离清单中的可控行为，已覆盖大部分可预防的癌症</li><li>恐慌「含致癌物」的标题之前，先看分级与剂量</li></ul><div class="atip">💡 把「防癌」翻译成三个词：戒烟限酒、防霉防感染、少加工肉——比任何昂贵的保健品都有效。</div><div class="awarn">⚠️ 谈毒性不谈剂量是伪科学，谈剂量不谈积累也是；本系列其余文章给出各条的具体操作。</div><div class="aquote">防癌不是买护身符，是把证据清单上的可控行为一个个改掉。</div>`
    },
    {
      id: "harm-kitchen",
      cat: "省大钱",
      series: "harmful",
      cover: "assets/img/cover-food.svg",
      date: "11-28",
      read: "3 分钟",
      tags: ["厨房", "黄曲霉毒素", "油烟"],
      title: "🍳 厨房里的隐患清单：霉变、油壶、砧板与油烟机",
      excerpt: "厨房是全家健康的第一道防线，也是黄曲霉毒素、油烟和交叉污染的聚集地。一份低成本改造清单。",
      bodyHtml: `<p>厨房隐患的花费不高，改的只是习惯。重点三件事：防霉、防油烟、防交叉污染。</p><h3>黄曲霉毒素（1 类致癌物）</h3><ul><li>藏身处：霉变的花生玉米坚果、久用潮湿的木筷木砧板、小作坊土榨花生油</li><li>特性：耐高温，普通烹饪无法灭活，毒性极强</li><li>对策核心是「防潮防霉」，不是「高温消毒」</li></ul><h3>日常动作</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">霉变食物整包丢弃——菌丝早已扩散，切掉发霉部分没有用</span></div><div class="step"><span class="step__no">2</span><span class="step__text">木筷木砧板 3-6 个月更换，或改用不锈钢与合金材质，用后立放沥干</span></div><div class="step"><span class="step__no">3</span><span class="step__text">油壶避光存放，每 2-3 个月彻底清洗一次，不要把新油倒进剩油</span></div><div class="step"><span class="step__no">4</span><span class="step__text">炒菜全程开抽油烟机，关火后再续排 3 分钟</span></div></div><h3>另外两条</h3><ul><li>生熟分开：两块砧板两把刀，生肉放冰箱下层并单独包装</li><li>隔夜菜：及时冷藏、彻底加热；绿叶菜与凉菜尽量当顿吃完</li></ul><div class="atip">💡 一块合金砧板加一双合金筷的替换成本不到百元，是厨房里性价比最高的健康投资。</div><div class="awarn">⚠️ 「土榨油更香更纯」是误区：黄曲霉毒素超标风险高，选正规品牌的压榨油。</div><div class="aquote">厨房安全的本质是防霉、防油烟、防交叉——三件事做到位，就赢过大半家庭。</div>`
    },
    {
      id: "harm-supplement",
      cat: "省大钱",
      series: "harmful",
      cover: "assets/img/cover-vip.svg",
      date: "11-28",
      read: "3 分钟",
      tags: ["保健品", "蓝帽子", "查询"],
      title: "💊 保健品不是药：蓝帽子、备案号与查询姿势",
      excerpt: "保健食品的法定定位是「调节机能」，不能治病。查清蓝帽子与备案号，能避开大半智商税。",
      bodyHtml: `<p>保健食品不是药品，法定功能是调节机体机能，任何「治病、抗癌、替代药物」的宣传都越界了。花两分钟查证资质，能过滤掉绝大多数坑。</p><h3>认标识</h3><ul><li>正规保健食品带「蓝帽子」标志与批准文号或备案号</li><li>普通食品不得宣称任何保健功能</li><li>进口膳食补充剂按不同规则管理，查不到国内备案信息的谨慎对待</li></ul><h3>查询姿势</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">记下产品包装上的批准文号或备案号</span></div><div class="step"><span class="step__no">2</span><span class="step__text">在国家市场监督管理总局的「特殊食品信息查询平台」检索核验</span></div><div class="step"><span class="step__no">3</span><span class="step__text">查不到的，不管宣传多响都放弃</span></div><div class="step"><span class="step__no">4</span><span class="step__text">声称疗效的直接判定违规，可向 12315 反映</span></div></div><h3>高频智商税场景</h3><ul><li>针对老人的「健康讲座」：送鸡蛋、旅游，收尾卖万元套餐</li><li>「酵素」「排酸」「酸碱体质」类伪概念产品</li><li>大剂量抗氧化单品「防癌防衰」的说法</li><li>儿童「益智」「增高」类神药</li></ul><div class="atip">💡 营养素补充的朴素顺序：先看饮食与体检缺什么，再按医嘱补；不缺就别补，过量同样有害。</div><div class="awarn">⚠️ 保健品与药物同服可能产生相互作用；慢病人群、孕产妇使用前咨询医生或药师。</div><div class="aquote">保健品的合法上限是「辅助」——谁承诺疗效，谁就在违法边缘。</div>`
    },
    {
      id: "harm-quit",
      cat: "省大钱",
      series: "harmful",
      cover: "assets/img/cover-grid.svg",
      date: "11-27",
      read: "3 分钟",
      tags: ["习惯替换", "两周实验", "止损"],
      title: "🧯 有害习惯止损清单：两周替换实验",
      excerpt: "习惯不能被「戒掉」，只能被「替换」。两周替换实验是改掉有害习惯的最小可执行单元。",
      bodyHtml: `<p>有害习惯的共同结构是「触发场景 → 自动行为 → 短期奖励」。直接对抗必败，正确做法是给同一个触发场景换一个出口。</p><h3>常见习惯与替换</h3><ul><li>睡前刷手机 → 手机放卧室外充电，换纸书 10 分钟</li><li>久坐超 1 小时 → 定时起身倒水或拉伸 2 分钟</li><li>每天一瓶含糖饮料 → 先换无糖茶过渡，再降为偶尔</li><li>情绪性进食 → 先喝一杯水等 10 分钟，多数「饿」其实是情绪</li></ul><h3>两周实验设计</h3><div class="steps"><div class="step"><span class="step__no">1</span><span class="step__text">选一个习惯，写下触发场景（时间、地点、情绪）</span></div><div class="step"><span class="step__no">2</span><span class="step__text">定义替换动作，具体到动作本身</span></div><div class="step"><span class="step__no">3</span><span class="step__text">每天只记录「做了 / 没做」，不做自我评价</span></div><div class="step"><span class="step__no">4</span><span class="step__text">第 14 天复盘：哪类场景成功率最高，下一轮复制它</span></div></div><h3>与站内其他系列的联动</h3><ul><li>睡眠细节看「养生与作息」系列</li><li>运动习惯看「锻炼健身」系列</li><li>压力与情绪工具看「养生与作息」系列</li></ul><div class="atip">💡 改习惯的顺序：先改环境（让坏习惯变难），再改行为。顺序反了，靠意志力必败。</div><div class="awarn">⚠️ 烟瘾、酒瘾的戒断请用医学资源（戒烟门诊、12320 热线），「纯意志力戒断」的成功率远低于科学方法。</div><div class="aquote">与其和习惯对抗，不如给它换个出口。</div>`
    }
  ]
};
