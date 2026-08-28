// ============================================================
// 人生回测流 · 动态 NPC 合成演示
// 数据源说明：本页当前使用「模拟数据」，字段与知乎开放平台
// zhihu_search 接口返回结构一致（Title / ContentText / AuthorName /
// Url / PublishTime / RelevanceScore / AuthorityLevel / LikeCount /
// CommentCount / CommentInfoList）。接入真实接口时，替换 dataAdapter
// 中的 retrieve 实现为 /api/search 调用即可，下游排序/生成逻辑不变。
// ============================================================

// ---------- 模拟数据 ----------
const NODES = [
  {
    id: 'kaoyan',
    label: '24 岁 · 考研二战',
    short: '考研二战',
    context: {
      age: 24, year: 2024, event: '考研一战失利', emotion: '不甘 · 迷茫',
      options: ['二战', '直接工作', '考公'],
      peer: '37% 的同龄人选择了二战',
    },
    queries: ['24岁 考研二战 值得吗', '考研二战失败 去工作 后悔吗', '二战考研 上岸 经验'],
    fragments: [
      {
        type: 'A',
        title: '如何理性评估二战 vs 工作？一个咨询师的拆解',
        authorName: '咨询师老王', url: 'https://www.zhihu.com/question/612345678/answer/3987654321',
        publishTime: '2024-01-15', relevanceScore: 0.93, authorityLevel: 4,
        likeCount: 8230, commentCount: 512, eraFit: 0.95, eventMatch: 0.9,
        contentText: '先说结论：二战值不值，取决于你一战失败的原因可不可修复。\n如果是方法问题（复习策略、择校过高、信息差），二战是值得的；如果是状态问题（身体、情绪、家庭不支持），二战大概率重复。\n我建议用一张表打分：失败原因可修复性、家庭经济压力、心理承受力、年龄成本、退路选项。五个维度过完，答案自己就出来了。',
        comments: [
          { author: '麦田守望者', text: '"失败原因可修复性"这条太关键了，我当年就是没想清楚，白耗一年。' },
          { author: '一苇以航', text: '理性派回答，收藏了。' },
        ],
        narrative: {
          reason: 'TA 在 24 岁那年，也面对了『二战还是工作』。',
          era: '2024 年，考研报名人数连续两年回落，但上岸难度没有明显降低。',
          event: '一个常被二战考生找来评估的咨询师，见过上百个"要不要再来一年"的案例。',
          causal: ['背景：一战失败，家里支持再考一年，但经济不宽裕', '选项：二战 / 直接工作 / 考公', '选择：用五维打分表评估自己的失败原因可修复性', '代价：理性决策避免了"用一年时间重复错误"', '反思：值不值得不是看决心，而是看失败原因能不能修'],
          insight: '别用感动自己的努力，去掩盖一个可以提前算清楚的账。',
        },
      },
      {
        type: 'A',
        title: '考研二战上岸，我来说说这一年值不值',
        authorName: '林深见鹿', url: 'https://www.zhihu.com/question/612345678/answer/3876543210',
        publishTime: '2023-03-18', relevanceScore: 0.9, authorityLevel: 3,
        likeCount: 4210, commentCount: 386, eraFit: 0.9, eventMatch: 0.85,
        contentText: '2022 年一战 326 分，2023 年二战 389 分上岸。\n这一年我失去的是：一年的应届生身份、一笔生活费、无数个自我怀疑的深夜。\n得到的是：更好的学校、更清楚自己想要什么，以及"原来我可以扛住"这件事本身。\n如果问我值不值——对我是值的，但前提是你能接受最坏的结果，并且真的复盘了一战的问题。',
        comments: [
          { author: '上岸的小鲸鱼', text: '同二战上岸，最后一句"能接受最坏结果"是实话。' },
        ],
        narrative: {
          reason: 'TA 在 24 岁那年，也选择了『二战』。',
          era: '2023 年春天，考研国家线公布，又是几家欢喜几家愁。',
          event: '一个一战 326 分、二战 389 分上岸的人，在查分后写下了这一年的账。',
          causal: ['背景：一战失败，离目标院校差 20 分', '选项：二战 / 调剂 / 工作', '选择：复盘一战后决定再来一年，换了复习方法', '代价：损失应届身份、生活费与一年的时间', '反思：值得的前提是复盘了问题，且能接受最坏结果'],
          insight: '这一年值不值，答案在你自己能不能扛住最坏的结果。',
        },
      },
      {
        type: 'A',
        title: '二战失败后我选择去工作，现在过得怎么样',
        authorName: '一只脆脆鲨', url: 'https://www.zhihu.com/question/612345678/answer/3765432109',
        publishTime: '2021-06-02', relevanceScore: 0.86, authorityLevel: 2,
        likeCount: 1580, commentCount: 142, eraFit: 0.7, eventMatch: 0.8,
        contentText: '二战失败那天我在宿舍哭了很久，后来决定去工作。\n现在工作两年，说实话没有"逆袭"的剧本，但也没有想象中的惨。\n最大的变化是：我终于不用再为"考上"这一个目标活了。工资不高，但下班能去跑步，周末能回趟家。\n如果你问我后悔吗——不后悔，因为我试过了，我知道自己尽力了。',
        comments: [],
        narrative: {
          reason: 'TA 也在 20 多岁，面对过『二战失败后该去哪』。',
          era: '2021 年，考研人数突破 377 万，二战成为很多人的默认选项。',
          event: '一个二战失败后选择直接工作的人，两年后回望这段经历。',
          causal: ['背景：二战再次失败，身心俱疲', '选项：三战 / 直接工作', '选择：放弃三战，先进入职场', '代价：放弃名校执念，从普通岗位做起', '反思：人生不是只有"考上"一条活法'],
          insight: '承认自己尽力了，也是一种上岸。',
        },
      },
      {
        type: 'B',
        title: '25岁考研三战，我想劝退一部分人',
        authorName: '知行合一', url: 'https://www.zhihu.com/question/612345678/answer/3654321098',
        publishTime: '2022-12-11', relevanceScore: 0.8, authorityLevel: 2,
        likeCount: 973, commentCount: 210, eraFit: 0.55, eventMatch: 0.85,
        contentText: '我是三战上岸的，但我想劝退一部分人：家里经济压力大的、心理状态已经出问题的、把考研当逃避工作的。\n三战最大的成本不是时间，是你和同龄人的节奏彻底错开了。\n如果你符合上面任意一条，先去找工作，想清楚了再回来考，不丢人。',
        comments: [
          { author: '小鹿乱撞', text: '"把考研当逃避"这句扎心了。' },
        ],
        narrative: {
          reason: 'TA 也曾在『二战还是三战』的节点上，选择了再考一次。',
          era: '2022 年，考研热度空前，"上岸"成为流行词。',
          event: '一个三战上岸的人，没有劝人坚持，反而劝退一部分人。',
          causal: ['背景：三战上岸，代价是与同龄人节奏错开', '选项：坚持考研 / 先工作', '选择：考完了，但承认这不该是所有人的路', '代价：三年时间，错过了应届红利', '反思：有人该坚持，有人该先工作'],
          insight: '坚持是美德，但有些坚持，只是不敢面对另一条路。',
        },
      },
      {
        type: 'B',
        title: '放弃考研去创业三年后，我重新考研了',
        authorName: '江畔何人', url: 'https://www.zhihu.com/question/612345678/answer/3543210987',
        publishTime: '2019-08-30', relevanceScore: 0.78, authorityLevel: 1,
        likeCount: 654, commentCount: 88, eraFit: 0.2, eventMatch: 0.95,
        contentText: '2015 年放弃考研去创业，做了三年餐饮，2018 年底关店，2019 年重新考研。\n绕了一大圈，我又回到了当初那个岔路口。\n但这次不一样：我知道自己为什么考研了，而不是因为大家都考。\n创业给我的不是钱，是"试错后终于想明白自己要什么"的确定感。',
        comments: [],
        narrative: {
          reason: 'TA 在 24 岁那年，也面对过『考研还是另闯一条路』。',
          era: '2019 年，创业潮退去，很多人回到起点重新选择。',
          event: '一个绕路三年、关店后重新考研的人，回望那个岔路口。',
          causal: ['背景：24 岁，考研和创业摆在面前', '选项：考研 / 创业', '选择：先选了创业', '代价：三年时间与投入打了水漂', '反思：绕路让"为什么考研"变得确定'],
          insight: '绕过的路不算白走，它只是让你把答案想得更清楚。',
        },
      },
    ],
  },
  {
    id: 'graduate',
    label: '22 岁 · 毕业去向',
    short: '毕业去向',
    context: {
      age: 22, year: 2024, event: '本科毕业', emotion: '焦虑 · 比较',
      options: ['进大厂', '创业', '考编'],
      peer: '41% 的同龄人选择考编或考公',
    },
    queries: ['22岁 毕业 大厂还是考编', '应届生 创业 经历 后悔', '考公 上岸 三年后 生活'],
    fragments: [
      {
        type: 'A', title: '毕业进大厂三年，我劝应届生想清楚再卷',
        authorName: '北漂的椰', url: 'https://www.zhihu.com/question/623456789/answer/4887654321',
        publishTime: '2023-09-12', relevanceScore: 0.92, authorityLevel: 3,
        likeCount: 5120, commentCount: 468, eraFit: 0.9, eventMatch: 0.85,
        contentText: '校招进了某大厂，三年后我劝应届生别只看薪资包。\n这里教会我做事，但也让我明白：大厂是放大器，不是救生圈。\n你带着问题进来，问题只会被放大。想清楚自己要什么再卷，不然卷到最后发现卷错了方向。',
        comments: [{ author: '咸鱼翻身中', text: '"放大器不是救生圈"记下了。' }],
        narrative: {
          reason: 'TA 在 22 岁那年，也面对了『大厂还是其他』。',
          era: '2023 年，大厂光环还在，但"上岸"叙事开始松动。',
          event: '一个进大厂三年的人，回头劝应届生想清楚再卷。',
          causal: ['背景：校招进大厂，薪资诱人', '选项：大厂 / 考编 / 创业', '选择：先选了大厂', '代价：三年高强度，身体与方向感都在耗损', '反思：大厂是放大器，不是救生圈'],
          insight: '卷之前先想清楚方向，不然只是把错误加速。',
        },
      },
      {
        type: 'A', title: '22岁考编上岸，聊聊"一眼望到头"这件事',
        authorName: '上岸的小陈', url: 'https://www.zhihu.com/question/623456789/answer/4776543210',
        publishTime: '2024-02-20', relevanceScore: 0.89, authorityLevel: 2,
        likeCount: 2980, commentCount: 231, eraFit: 0.95, eventMatch: 0.8,
        contentText: '22 岁考编上岸，现在很多人问我"一眼望到头不无聊吗"。\n说实话，稳定带给我的安全感，比想象中值钱。\n我没有多热爱这份工作，但它让我有余力去经营生活本身。\n"一眼望到头"不是贬义，前提是你知道自己要什么。',
        comments: [],
        narrative: {
          reason: 'TA 在 22 岁那年，选择了『考编上岸』。',
          era: '2024 年，考公考编热度持续，"稳定"重新成为年轻人的关键词。',
          event: '一个 22 岁考编上岸的人，回应"一眼望到头"的质疑。',
          causal: ['背景：毕业即考编，一次上岸', '选项：考编 / 大厂 / 创业', '选择：选了稳定', '代价：放弃高薪想象与可能性', '反思：稳定本身是一种选择，不是失败'],
          insight: '一眼望到头不是贬义，前提是你知道自己要什么。',
        },
      },
      {
        type: 'B', title: '毕业就创业的年轻人，后来都怎么样了',
        authorName: '老周创业笔记', url: 'https://www.zhihu.com/question/623456789/answer/4665432109',
        publishTime: '2018-11-05', relevanceScore: 0.82, authorityLevel: 2,
        likeCount: 1980, commentCount: 356, eraFit: 0.3, eventMatch: 0.9,
        contentText: '我见过太多毕业就创业的年轻人。\n幸存者会说"年轻就是本钱"，但我见到的更多是：把家里的钱、同学的钱、自己的信用都搭进去。\n创业不是学历的替代品，是另一种专业。没有资源、没有行业认知，先打工积累，不丢人。',
        comments: [{ author: '程序员老张', text: '见过太多反例，这句是良心话。' }],
        narrative: {
          reason: 'TA 见过很多『毕业就创业』的年轻人。',
          era: '2018 年，"大众创业"余温尚在，遍地都是热血。',
          event: '一个见过大量创业案例的人，讲毕业即创业的真实代价。',
          causal: ['背景：毕业就创业被视为勇敢', '选项：创业 / 先就业', '选择：有人选了创业', '代价：资金、信用与时间的高损耗', '反思：创业是另一种专业，不是学历替代品'],
          insight: '年轻是本钱，但也经不起几次all in。',
        },
      },
      {
        type: 'B', title: '大厂裸辞考公，我后悔没有早点想清楚',
        authorName: '半山听雨', url: 'https://www.zhihu.com/question/623456789/answer/4554321098',
        publishTime: '2021-07-30', relevanceScore: 0.79, authorityLevel: 1,
        likeCount: 760, commentCount: 132, eraFit: 0.4, eventMatch: 0.85,
        contentText: '在大厂熬了两年，裸辞考公。\n后悔的不是裸辞，是没早点想清楚自己要什么，白白内耗了两年。\n如果能在 22 岁想明白"我要的是确定性"，我可能不会绕这么大一圈。',
        comments: [],
        narrative: {
          reason: 'TA 也做过『大厂还是稳定』的抉择，最后绕了回来。',
          era: '2021 年，互联网裁员传闻渐起，考公热度上升。',
          event: '一个大厂裸辞考公的人，复盘自己绕的路。',
          causal: ['背景：大厂工作两年，内耗严重', '选项：继续 / 裸辞考公', '选择：裸辞考公', '代价：两年时间与应届优势', '反思：问题不是选错，是没想清楚'],
          insight: '最贵的不是选错，是没想清楚就上路。',
        },
      },
    ],
  },
  {
    id: 'career',
    label: '28 岁 · 职业转型',
    short: '职业转型',
    context: {
      age: 28, year: 2024, event: '想转行', emotion: '倦怠 · 不甘',
      options: ['继续本行', '转行', '自由职业'],
      peer: '29% 的同龄人考虑过转行',
    },
    queries: ['28岁 转行 值得吗', '30岁 转行 自由职业 经历', '中年转型 后悔 经验'],
    fragments: [
      {
        type: 'A', title: '28岁从土木转行程序员，说说这一路的代价',
        authorName: '山高水长', url: 'https://www.zhihu.com/question/634567890/answer/5776543210',
        publishTime: '2023-05-14', relevanceScore: 0.91, authorityLevel: 3,
        likeCount: 6100, commentCount: 522, eraFit: 0.9, eventMatch: 0.85,
        contentText: '28 岁从土木转行程序员，说代价：收入归零重来、年龄劣势、学习曲线陡。\n说收获：终于在做自己擅长的、有反馈的工作。\n转行不是逃避，是把"我不适合"翻译成"我适合什么"。前提是先用业余时间验证，而不是裸辞。',
        comments: [{ author: '搬砖的胖子', text: '同土木人，看到泪目。' }],
        narrative: {
          reason: 'TA 在 28 岁那年，也面对了『转行还是继续』。',
          era: '2023 年，传统行业下行，程序员红利见顶，转行话题两极分化。',
          event: '一个 28 岁从土木转行程序员的人，清算这一路的代价。',
          causal: ['背景：土木行业下行，看不到成长反馈', '选项：继续本行 / 转行', '选择：用业余时间验证后转行', '代价：收入归零、年龄劣势、学习曲线', '反思：转行是把"我不适合"翻译成"我适合什么"'],
          insight: '先验证再下水，别用裸辞逼自己成长。',
        },
      },
      {
        type: 'A', title: '30岁裸辞做自由职业两年，我的真实收入',
        authorName: '自由人阿禾', url: 'https://www.zhihu.com/question/634567890/answer/5665432109',
        publishTime: '2024-01-08', relevanceScore: 0.87, authorityLevel: 2,
        likeCount: 3420, commentCount: 410, eraFit: 0.95, eventMatch: 0.8,
        contentText: '30 岁裸辞做自由职业，两年了，说点真实的：\n第一年收入只有上班时的 6 成，第二年才追平。\n自由职业最大的成本不是收入波动，是"没有人替你兜底"的心理压力。\n适合的人：有技能、有存款、有客户资源。不适合的人：想逃离职场的人。',
        comments: [],
        narrative: {
          reason: 'TA 在 30 岁那年，也选了『自由职业』这条路。',
          era: '2024 年，自由职业成为"逃离职场"叙事的新出口。',
          event: '一个 30 岁裸辞做自由职业两年的人，公布真实账本。',
          causal: ['背景：职场倦怠，想掌握自己的时间', '选项：继续上班 / 自由职业', '选择：裸辞试水', '代价：第一年收入腰斩、心理压力陡增', '反思：自由职业挑人，不是逃离的退路'],
          insight: '自由的前提是自律，和一笔足够你试错的存款。',
        },
      },
      {
        type: 'B', title: '35岁被裁后重新出发，我反而松了一口气',
        authorName: '大厂老兵', url: 'https://www.zhihu.com/question/634567890/answer/5554321098',
        publishTime: '2020-10-20', relevanceScore: 0.85, authorityLevel: 2,
        likeCount: 8870, commentCount: 640, eraFit: 0.35, eventMatch: 0.9,
        contentText: '35 岁被裁，曾经的天塌了。\n但现在回头看，被裁反而让我被迫停下来，重新想自己到底要什么。\n我 28 岁时也想过转行，但总觉得"来不及了"。\n35 岁证明：只要你开始，就比原地不动强。',
        comments: [{ author: '王不留行', text: '28岁说来不及，35岁开始，太真实。' }],
        narrative: {
          reason: 'TA 在 28 岁那年，也犹豫过『要不要转行』。',
          era: '2020 年，疫情冲击下裁员潮，中年危机成为公共话题。',
          event: '一个 35 岁被裁后重新出发的人，回望 28 岁那个犹豫的自己。',
          causal: ['背景：28 岁想转行，觉得来不及', '选项：行动 / 继续等', '选择：等了七年，直到被裁', '代价：错过最佳窗口', '反思：开始永远不晚，晚的是不开始'],
          insight: '28 岁说来不及，35 岁才开始——只要你开始，就比原地强。',
        },
      },
      {
        type: 'B', title: '转行最大的坑：把兴趣当能力',
        authorName: 'HR老韩', url: 'https://www.zhihu.com/question/634567890/answer/5443210987',
        publishTime: '2022-03-11', relevanceScore: 0.83, authorityLevel: 4,
        likeCount: 5420, commentCount: 388, eraFit: 0.5, eventMatch: 0.95,
        contentText: '做了十年 HR，见过太多转行失败的案例，共性只有一个：把兴趣当能力。\n喜欢摄影 ≠ 能靠摄影吃饭；喜欢写作 ≠ 能靠写作谋生。\n转行前先问自己：这个领域你做过作品吗？有人为你的作品付过费吗？\n没有，就先兼职验证，别急着辞职。',
        comments: [],
        narrative: {
          reason: 'TA 见过很多『28 岁想转行』的人，也见过转行失败。',
          era: '2022 年，跳槽转行话题火热，人人想换赛道。',
          event: '一个十年 HR，拆解转行失败者的共同原因。',
          causal: ['背景：很多人想转行，但方向模糊', '选项：验证后转 / 冲动裸辞', '选择：很多人冲动裸辞', '代价：试错成本高、信心受挫', '反思：兴趣要变成作品，作品要经过付费验证'],
          insight: '转行前先问：你的兴趣，有人付过费吗？',
        },
      },
    ],
  },
];

// ---------- 排序引擎（信号加权） ----------
const WEIGHTS = { relevance: 0.35, authority: 0.2, engagement: 0.25, eraOrEvent: 0.2 };

function engagementNorm(f) {
  const raw = 1 + f.likeCount + f.commentCount * 2;
  return Math.min(1, Math.log(raw) / Math.log(20000));
}

function score(f) {
  const s = {
    relevance: f.relevanceScore,
    authority: f.authorityLevel / 4,
    engagement: Number(engagementNorm(f).toFixed(3)),
    eraOrEvent: f.type === 'A' ? f.eraFit : f.eventMatch,
  };
  const total = WEIGHTS.relevance * s.relevance + WEIGHTS.authority * s.authority
    + WEIGHTS.engagement * s.engagement + WEIGHTS.eraOrEvent * s.eraOrEvent;
  return { ...s, total: Number(total.toFixed(3)) };
}

function selectNPCs(fragments) {
  const seen = new Set();
  const ranked = fragments
    .map((f) => ({ f, s: score(f) }))
    .sort((a, b) => b.s.total - a.s.total)
    .filter(({ f }) => (seen.has(f.authorName) ? false : (seen.add(f.authorName), true)));
  const top = ranked.slice(0, 4);
  // 多样性规则：至少保留 1 个 B 类（事件抉择相同）视角
  if (!top.some((t) => t.f.type === 'B')) {
    const firstB = ranked.find((t) => t.f.type === 'B');
    if (firstB && !top.includes(firstB)) {
      top[top.length - 1] = firstB;
      top.sort((a, b) => b.s.total - a.s.total);
    }
  }
  return { ranked, top };
}

// ---------- DOM 工具 ----------
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function clear(node) { node.innerHTML = ''; }

// ---------- 渲染 ----------
function renderNodeContext(node, container) {
  const c = node.context;
  const ctx = el('div', 'lb-ctx');
  [
    ['年龄', `${c.age} 岁`],
    ['现实年份', `${c.year} 年`],
    ['节点事件', c.event],
    ['情绪标签', c.emotion],
    ['同龄人参照', c.peer],
  ].forEach(([k, v]) => {
    const cell = el('div', 'cell');
    cell.appendChild(el('b', null, k));
    cell.appendChild(el('span', null, v));
    ctx.appendChild(cell);
  });
  container.appendChild(ctx);

  const optLine = el('p', null, `可选分支：${c.options.join(' / ')}`);
  optLine.style.margin = '0 0 10px';
  container.appendChild(optLine);

  const qTitle = el('div', 'cell', null);
  const queries = el('ul', 'lb-queries');
  node.queries.forEach((q) => queries.appendChild(el('li', null, `search zhihu --query "${q}"`)));
  container.appendChild(el('p', 'lb-note', '→ 构造检索 query（时间 + 事件 / 选择 + 代价 / 情绪 + 反思）'));
  container.appendChild(queries);
}

function renderFragments(node, container) {
  node.fragments.forEach((f) => {
    const card = el('div', 'frag');
    const link = el('a', 'frag-title', f.title);
    link.href = f.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    card.appendChild(link);

    const meta = el('div', 'frag-meta');
    meta.appendChild(el('span', 'badge ' + (f.type === 'A' ? 'badge-a' : 'badge-b'), f.type === 'A' ? 'A · 时间抉择相同' : 'B · 事件抉择相同'));
    meta.appendChild(el('span', null, f.authorName));
    meta.appendChild(el('span', null, f.publishTime));
    meta.appendChild(el('span', 'badge badge-auth', `权威 ${f.authorityLevel}`));
    meta.appendChild(el('span', null, `${f.likeCount} 赞 · ${f.commentCount} 评论`));
    meta.appendChild(el('span', null, `相关度 ${f.relevanceScore}`));
    card.appendChild(meta);
    card.appendChild(el('p', 'frag-text', f.contentText));

    if (f.comments.length) {
      const box = el('div', 'frag-comments');
      box.appendChild(el('div', 'k', '精选评论：'));
      f.comments.forEach((cm) => {
        const line = el('div', 'cm');
        line.appendChild(el('b', null, cm.author + '：'));
        line.appendChild(document.createTextNode(cm.text));
        box.appendChild(line);
      });
      card.appendChild(box);
    }
    container.appendChild(card);
  });
}

function renderRank(node, container) {
  const { ranked, top } = selectNPCs(node.fragments);
  const picked = new Set(top.map((t) => t.f.authorName));

  const table = el('table', 'rank');
  const thead = el('thead');
  const hr = el('tr');
  ['视角', '相关度', '权威', '互动', '时代/事件', '总分', '类型'].forEach((h) => hr.appendChild(el('th', null, h)));
  thead.appendChild(hr);
  table.appendChild(thead);

  const tbody = el('tbody');
  ranked.forEach(({ f, s }) => {
    const tr = el('tr');
    if (picked.has(f.authorName)) tr.className = 'pick';
    tr.appendChild(el('td', null, f.authorName));
    tr.appendChild(el('td', null, s.relevance.toFixed(2)));
    tr.appendChild(el('td', null, (s.authority * 4).toFixed(0)));
    tr.appendChild(el('td', null, s.engagement.toFixed(2)));
    tr.appendChild(el('td', null, s.eraOrEvent.toFixed(2)));
    tr.appendChild(el('td', 'score', s.total.toFixed(2)));
    tr.appendChild(el('td', null, f.type));
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  container.appendChild(table);

  container.appendChild(el('p', 'lb-note',
    `加权公式：相关度×0.35 + 权威×0.20 + 互动×0.25 + 时代/事件×0.20；同作者去重；聚焦 ${top.length} 个（高亮行），并保证至少 1 个 B 类视角。`));
}

function renderNPCs(node, container) {
  const { top } = selectNPCs(node.fragments);
  top.forEach(({ f, s }, i) => {
    const n = f.narrative;
    const npc = el('div', 'npc');
    const head = el('div', 'npc-head');
    head.appendChild(el('span', 'badge ' + (f.type === 'A' ? 'badge-a' : 'badge-b'), f.type === 'A' ? 'A · 时间抉择相同' : 'B · 事件抉择相同'));
    head.appendChild(el('span', 'npc-name', `NPC-${f.type}${i + 1} · ${f.authorName}`));
    npc.appendChild(head);

    npc.appendChild(el('div', 'npc-reason', `匹配理由：`));
    npc.querySelector('.npc-reason').appendChild(el('b', null, n.reason));

    const blocks = [
      ['时代背景', n.era],
      ['具体事件', n.event],
      ['五步因果链', n.causal.map((x) => `· ${x}`).join('\n')],
      ['一句感悟', n.insight],
    ];
    blocks.forEach(([k, v]) => {
      const b = el('div', 'npc-block');
      b.appendChild(el('div', 'k', k));
      b.appendChild(el('p', null, v));
      npc.appendChild(b);
    });

    npc.appendChild(el('div', 'npc-cite',
      `引用溯源：${f.authorName}《${f.title}》（${f.publishTime}）`));

    if (i === 0) {
      const details = el('details', 'prompt');
      const summary = el('summary', null, '查看「直答生成」提示词示例');
      const pre = el('pre', null, [
        '你是知乎内容改编助手。基于以下真实回答片段，合成一位"平行宇宙管理员"NPC 的旁白：',
        '',
        `【片段】《${f.title}》 ${f.authorName}（${f.publishTime}）`,
        `【权威等级】${f.authorityLevel} · 点赞 ${f.likeCount} · 评论 ${f.commentCount}`,
        `【内容】${f.contentText.slice(0, 120)}…`,
        '',
        '【要求】',
        '1. 第一人称口吻，贴近原文作者语言习惯；',
        '2. 结构：时代背景一句话切入 → 具体事件 → 五步因果链（背景/选项/选择/代价/反思）→ 一句感悟升华；',
        '3. 节制：一个节点最多 3–5 句感悟；',
        '4. 不得超出片段事实，不虚构作者未说的人生经历；',
        '5. 输出时附带原文引用（作者昵称 + 原文链接）。',
      ].join('\n'));
      details.appendChild(summary);
      details.appendChild(pre);
      npc.appendChild(details);
    }

    container.appendChild(npc);
  });
}

function renderCitations(node, container) {
  const list = el('ul', 'cite-list');
  node.fragments.forEach((f) => {
    const li = el('li');
    const a = el('a', null, `《${f.title}》`);
    a.href = f.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    li.appendChild(a);
    li.appendChild(el('div', 'c-meta', `${f.authorName} · ${f.publishTime} · 权威 ${f.authorityLevel} · ${f.likeCount} 赞`));
    list.appendChild(li);
  });
  container.appendChild(list);

  const quota = node.queries.length + selectNPCs(node.fragments).top.length;
  container.appendChild(el('p', 'lb-note',
    `本节点估算：${node.queries.length} 次搜索 + ${selectNPCs(node.fragments).top.length} 次直答生成；命中缓存后可降至 0。当日上限：知乎搜索 1000 次 / 直答 100 次。`));

  const comp = el('div', 'compliance');
  comp.appendChild(el('b', null, '合规与引用规范'));
  const ul = el('ul');
  ['只引用开放平台可检索的公开内容，不爬取站内用户数据', '每条旁白带作者 + 原文链接 + 发布时间，生成不做无源发挥', '不跨帖拼凑真实作者的虚构传记；"核心命题"是内容立场，不是人物全面画像', '不涉及未公开信息；前瞻内容标注"概率推演，非命运定论"'].forEach((x) => ul.appendChild(el('li', null, x)));
  comp.appendChild(ul);
  container.appendChild(comp);
}

// ---------- 组装 ----------
const stepRenderers = [
  ['step-1', renderNodeContext],
  ['step-2', renderFragments],
  ['step-3', renderRank],
  ['step-4', renderNPCs],
  ['step-5', renderCitations],
];

function renderNode(node) {
  stepRenderers.forEach(([id, fn]) => {
    const box = document.getElementById(id);
    clear(box);
    fn(node, box);
  });
}

function initChips() {
  const wrap = document.getElementById('node-chips');
  NODES.forEach((node) => {
    const chip = el('button', 'lb-chip', node.short);
    chip.type = 'button';
    chip.appendChild(el('small', null, node.label));
    chip.addEventListener('click', () => {
      document.querySelectorAll('.lb-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      renderNode(node);
    });
    wrap.appendChild(chip);
  });
  wrap.querySelector('.lb-chip').classList.add('active');
  renderNode(NODES[0]);
}

document.getElementById('api-note-btn').addEventListener('click', () => {
  const note = document.getElementById('api-note');
  note.hidden = !note.hidden;
});

initChips();
