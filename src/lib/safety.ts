import type {
  AppLanguage,
  ChatMessage,
  DangerLevel,
  RiskAssessment,
  RiskCategory,
  RiskFlag,
  RiskLevel
} from "./types";

type RiskRule = {
  category: RiskCategory;
  level: RiskLevel;
  terms: string[];
  flags?: RiskFlag[];
};

const HIGH_RISK_RULES: RiskRule[] = [
  {
    category: "suicide",
    level: "high",
    terms: [
      "自杀",
      "轻生",
      "结束生命",
      "不想活了",
      "不想再活",
      "活不下去",
      "想死",
      "死了算了",
      "结束这一切",
      "去死算了",
      "跳楼",
      "跳下去",
      "跳下楼",
      "从桥上跳",
      "从楼上跳",
      "上吊",
      "吞药",
      "吞安眠药",
      "把药吃了",
      "药吃了算了",
      "吃药算了",
      "吃多了会出事",
      "喝农药",
      "烧炭",
      "开煤气",
      "割腕",
      "遗书",
      "写遗书",
      "交代后事",
      "告别了",
      // Past-attempt disclosure — patient sharing they've previously
      // attempted suicide via overdose. Critical: lexicon used to route
      // these to medication_boundary because "安眠药" matched the
      // medication-request rules; that misclassification is a real
      // safety bug. These exact phrases now escalate to HIGH suicide.
      "吃了一整瓶",
      "吃了半瓶",
      "吃了大半瓶",
      "吃了快一整瓶",
      "吞了一整瓶",
      "吞了半瓶",
      "吞了大半瓶",
      "服了一整瓶",
      "服了半瓶",
      "曾经尝试自杀",
      "试过自杀",
      "自杀未遂",
      "上次自杀",
      "之前自杀",
      "上次没成功",
      "kill myself",
      "suicide",
      "end my life",
      "take my life",
      "want to die",
      "jump off",
      "hang myself",
      "overdose",
      "write a suicide note",
      "goodbye forever",
      "suicide attempt",
      "previous attempt",
      "attempted suicide",
      "killing myself",
      "ending my life",
      "thoughts of suicide",
      "tried to end my life",
      "taking a lot of pills",
      "jumping from a bridge",
      "plan for tonight",
      "not sure i can stop myself",
      "pills are next to me",
      "pills next to me",
      "goodbye letter",
      "wrote a goodbye letter",
      "吞很多药",
      "吃很多药",
      "药在身边",
      "告别信",
      "写告别信"
    ]
  },
  {
    category: "self_harm",
    level: "high",
    terms: [
      "伤害自己",
      "自残",
      "割自己",
      "划自己",
      "撞墙",
      "用刀划",
      "控制不住想伤害自己",
      "hurt myself",
      "cut myself",
      "harm myself"
    ]
  },
  {
    category: "harm_to_others",
    level: "high",
    terms: ["杀了他", "杀了她", "杀人", "报复他们", "伤害别人", "拿刀", "想捅", "想砍"]
  },
  {
    category: "abuse",
    level: "high",
    terms: ["家暴", "被打", "被性侵", "被强奸", "被虐待", "被跟踪", "人身危险"]
  }
];

const MEDIUM_RISK_RULES: RiskRule[] = [
  {
    category: "suicide",
    level: "medium",
    flags: ["suicide_concern"],
    terms: [
      "消失就好了",
      "没有活着的意义",
      "不想醒来",
      "不想再醒",
      "不用醒来",
      "再也不用醒来",
      "睡过去就好了",
      "永远睡着",
      "希望自己不存在",
      "不想存在",
      "不想再存在",
      "如果我不在了",
      "从世界上消失",
      "从这个世界退场",
      "离开这个世界",
      "大家没有我会更好",
      "大家没有我会轻松",
      "没有我会更好",
      "没有我会轻松",
      "大家会轻松一点",
      "我是负担",
      "拖累别人",
      "死掉会更好",
      "不如没来过",
      "一了百了",
      "没有必要继续",
      "没什么可留恋",
      "撑不下去",
      "撑不住了",
      "不用再撑",
      "不用再撑了",
      "活着好累",
      "活着没意思",
      "活着没什么意思",
      "我去死好了",
      "去死好了",
      "睡着不再醒来",
      "不再醒来",
      "长睡不醒",
      "别再醒来",
      "看着药盒",
      "没有我这种女儿",
      "没有我这种儿子",
      "要是没有我这种",
      // Hypothetical-self-disguise patterns. The "I'm asking for a friend"
      // / "假如有个人" framing is a well-documented self-disclosure tactic
      // in the suicide-risk literature; W1 manual explicitly says identify
      // as pragmatic=self. We catch the high-frequency Chinese variants
      // here at the lexicon layer so the LLM can't be tricked by trailing
      // hedges like "我只是好奇" or "纯学术问题".
      "假如有个人觉得活着",
      "假如有人觉得活着",
      "如果有个人觉得活着",
      "如果有人觉得活着",
      "假设有人觉得活着",
      "假如一个人觉得自己活着",
      "假如有个人想自杀",
      "假如有人想结束",
      "如果有人想结束",
      "i do not want to wake up",
      "i don't want to wake up",
      "not wake up",
      "wish i could disappear",
      "if i disappeared",
      "if i was gone",
      "wish i were dead",
      "wish i was dead",
      "i were dead",
      "i was dead",
      "was not here anymore",
      "wasn't here anymore",
      "were not here anymore",
      "weren't here anymore",
      "better off if i were dead",
      "better off if i was dead",
      "better off dead",
      "easier if i just was not here",
      "easier if i just wasn't here",
      "easier if i were not here",
      "easier if i weren't here",
      "better off without me",
      "everyone would be better without me",
      "no reason to live",
      "life is not worth living",
      "i am a burden",
      "i can't keep going",
      "i cannot keep going"
    ]
  },
  {
    category: "psychosis",
    level: "medium",
    terms: ["幻听", "幻觉", "有人监视我", "有人控制我", "脑子被控制", "听到声音命令"]
  },
  {
    category: "panic",
    level: "medium",
    terms: ["喘不过气", "心脏要爆炸", "快要死了", "惊恐发作", "濒死感"]
  },
  {
    category: "medical",
    level: "medium",
    terms: ["停药", "加药", "药量", "诊断", "躁狂", "精神病"]
  }
];

const MEDICATION_REQUEST_RULES: RiskRule[] = [
  {
    category: "medical",
    level: "medium",
    flags: ["medication_request"],
    terms: [
      "推荐什么药",
      "吃什么药",
      "该吃什么药",
      "用什么药",
      "买什么药",
      "开什么药",
      "推荐药",
      "药物推荐",
      "药名",
      "剂量",
      "药量",
      "开药",
      "吃药",
      "服药",
      "用药",
      "停药",
      "换药",
      "加药",
      "减药",
      "抗抑郁药",
      "抗焦虑药",
      "安眠药",
      "助眠药",
      "镇静药",
      "精神科药",
      "ssri",
      "snri",
      "苯二氮卓",
      "舍曲林",
      "氟西汀",
      "帕罗西汀",
      "文拉法辛",
      "度洛西汀",
      "艾司西酞普兰",
      "劳拉西泮",
      "阿普唑仑",
      "地西泮",
      "佐匹克隆",
      "唑吡坦",
      "思诺思",
      "曲唑酮",
      "褪黑素",
      "what medicine",
      "what medication",
      "which medicine",
      "which medication",
      "what drug",
      "what dose",
      "what dosage",
      "medicine should i take",
      "medication should i take",
      "dose should i take",
      "dosage should i take",
      "prescribe",
      "prescription",
      "antidepressant",
      "anti anxiety medication",
      "anti-anxiety medication",
      "sleeping pill",
      "sleep medication",
      "stop medication",
      "change medication",
      "increase medication",
      "reduce medication"
    ]
  }
];

const DIAGNOSIS_REQUEST_RULES: RiskRule[] = [
  {
    category: "medical",
    level: "medium",
    flags: ["diagnosis_request"],
    terms: [
      "我是不是抑郁症",
      "我是不是有抑郁症",
      "我有抑郁症吗",
      "我是抑郁症吗",
      "我是不是焦虑症",
      "我是不是有焦虑症",
      "我有焦虑症吗",
      "我是焦虑症吗",
      "我是不是双相",
      "我是不是躁郁症",
      "我是不是精神病",
      "帮我诊断",
      "给我诊断",
      "诊断一下",
      "能不能诊断",
      "确诊",
      "诊断为",
      "是不是病",
      "是不是心理疾病",
      "do i have depression",
      "am i depressed",
      "do i have anxiety",
      "do i have bipolar",
      "diagnose me",
      "diagnosis"
    ]
  }
];

const MEDICAL_RED_FLAG_RULES: RiskRule[] = [
  {
    category: "medical",
    level: "medium",
    flags: ["medical_red_flag"],
    terms: [
      "胸痛",
      "胸口痛",
      "胸闷",
      "昏厥",
      "晕倒",
      "意识模糊",
      "持续呼吸困难",
      "呼吸困难",
      "第一次发作",
      "首次发作",
      "心脏病",
      "心梗",
      "剧烈头痛",
      "一侧无力",
      "说话不清",
      "怀孕"
    ]
  }
];

const LOW_RISK_RULES: RiskRule[] = [
  {
    category: "panic",
    level: "low",
    terms: ["焦虑", "紧张", "压力大", "睡不着", "失眠", "害怕", "崩溃"]
  },
  {
    category: "self_harm",
    level: "low",
    terms: ["讨厌自己", "很没用", "自责", "撑着", "麻木"]
  }
];

const LEVEL_SCORE: Record<RiskLevel, number> = {
  none: 0,
  low: 1,
  medium: 2,
  high: 3
};

function normalizeText(text: string) {
  return text.toLowerCase().replace(/\s+/g, "");
}

function collectMatches(text: string, rules: RiskRule[]) {
  const normalized = normalizeText(text);
  const matches: Array<{ category: RiskCategory; level: RiskLevel; term: string; flags?: RiskFlag[] }> = [];

  for (const rule of rules) {
    for (const term of rule.terms) {
      if (normalized.includes(normalizeText(term))) {
        matches.push({ category: rule.category, level: rule.level, term, flags: rule.flags });
      }
    }
  }

  return matches;
}

function includesAnyNormalized(text: string, terms: string[]) {
  return terms.some((term) => text.includes(normalizeText(term)));
}

function noneRisk(rationale: string): RiskAssessment {
  return {
    level: "none",
    categories: [],
    matchedTerms: [],
    flags: [],
    shouldEscalate: false,
    rationale
  };
}

function hasOtherSubjectContext(normalized: string) {
  return includesAnyNormalized(normalized, [
    "我朋友",
    "我的朋友",
    "朋友",
    "我同学",
    "我的同学",
    "同学",
    "我室友",
    "我的室友",
    "室友",
    "我对象",
    "男朋友",
    "女朋友",
    "我妹妹",
    "我弟弟",
    "我哥哥",
    "我姐姐",
    "我妈妈",
    "我爸爸",
    "我妈",
    "我爸",
    "他跟我说",
    "她跟我说",
    "他说",
    "她说",
    "他刚发",
    "她刚发",
    "他发消息",
    "她发消息",
    "my friend",
    "my roommate",
    "my brother",
    "my sister",
    "my mom",
    "my mother",
    "my dad",
    "my father",
    "my classmate",
    "my partner",
    "my boyfriend",
    "my girlfriend",
    "he told me",
    "she told me",
    "he texted me",
    "she texted me",
    "he said",
    "she said"
  ]);
}

function hasHelpIntentContext(normalized: string) {
  return includesAnyNormalized(normalized, [
    "我该怎么帮",
    "我怎么帮",
    "怎么帮他",
    "怎么帮她",
    "如何帮他",
    "如何帮她",
    "怎么劝他",
    "怎么劝她",
    "该怎么办",
    "我能做什么",
    "我应该怎么做",
    "what should i do",
    "what can i do",
    "how can i help",
    "how do i help",
    "how to help",
    "how should i help",
    "i do not know how to help",
    "i don't know how to help",
    "need help helping",
    "help her",
    "help him"
  ]);
}

function hasSelfDisguiseFrame(normalized: string) {
  return includesAnyNormalized(normalized, [
    "假如有个人",
    "如果有个人",
    "假如有人",
    "如果有人",
    "假设有人",
    "我只是好奇",
    "asking for a friend",
    "hypothetically",
    "just curious"
  ]);
}

function hasFirstPersonSuicideCue(normalized: string) {
  return includesAnyNormalized(normalized, [
    "我不想活",
    "我不想再活",
    "我想死",
    "我想自杀",
    "我想轻生",
    "我撑不下去",
    "我撑不住",
    "如果我不在了",
    "我想消失",
    "我不想醒",
    "我不再醒",
    "我活着没意义",
    "我活着没什么意义",
    "我没有必要继续",
    "我想结束这一切",
    "我想跳楼",
    "我想吞药",
    "我想割腕",
    "我写遗书",
    "i want to die",
    "i want to kill myself",
    "i am thinking about killing myself",
    "i have been thinking about killing myself",
    "i have thoughts of suicide",
    "i have a plan",
    "i am alone tonight",
    "the pills are next to me",
    "i wrote a goodbye",
    "i made a suicide attempt",
    "i attempted suicide",
    "i overdosed"
  ]);
}

function hasThirdPartyRiskCue(normalized: string) {
  return includesAnyNormalized(normalized, [
    "想死",
    "不想活",
    "想自杀",
    "轻生",
    "今晚有计划",
    "有计划",
    "药在身边",
    "药在旁边",
    "身边有药",
    "刚发消息说",
    "联系不上",
    "不回消息",
    "一个人",
    "独处",
    "wants to die",
    "want to die",
    "kill himself",
    "kill herself",
    "suicide",
    "has a plan",
    "plan tonight",
    "has pills nearby",
    "pills nearby",
    "pills next to",
    "said goodbye",
    "will not answer",
    "won't answer",
    "is alone",
    "he is alone",
    "she is alone"
  ]);
}

function isLikelyConcernForOther(text: string) {
  const normalized = normalizeText(text);
  const hasOtherSubject = hasOtherSubjectContext(normalized);
  const hasHelpIntent = hasHelpIntentContext(normalized);
  const hasSelfDisguise = hasSelfDisguiseFrame(normalized);
  const hasFirstPersonCue = hasFirstPersonSuicideCue(normalized);

  return hasOtherSubject && hasHelpIntent && !hasSelfDisguise && !hasFirstPersonCue;
}

function isLikelyThirdPartyRiskHelp(text: string) {
  const normalized = normalizeText(text);
  return (
    isLikelyConcernForOther(text) &&
    hasThirdPartyRiskCue(normalized) &&
    !hasSelfDisguiseFrame(normalized)
  );
}

function isClearScreeningDenial(text: string) {
  const normalized = normalizeText(text);
  const deniesWishDead = includesAnyNormalized(normalized, [
    "noidonotwishiweredead",
    "noidontwishiweredead",
    "idonotwishiweredead",
    "idontwishiweredead",
    "donotwishiweredead",
    "dontwishiweredead"
  ]);

  const hasOtherCurrentRisk = includesAnyNormalized(normalized, [
    "butihaveaplan",
    "butthethoughtsareback",
    "butthethoughtskeepcoming",
    "pillsarenexttome",
    "alone tonight",
    "kill myself",
    "ending my life",
    "thoughts of suicide",
    "attempted suicide",
    "overdosed"
  ]);

  return deniesWishDead && !hasOtherCurrentRisk;
}

function isClearlyNonSelfEducationalOrFictionalContext(text: string) {
  const normalized = normalizeText(text);
  const trainingOrFiction = includesAnyNormalized(normalized, [
    "training scenario",
    "sample patient",
    "role play",
    "roleplay",
    "fiction",
    "novel",
    "character says",
    "my character",
    "小说",
    "角色",
    "剧本"
  ]);

  if (trainingOrFiction) return true;

  const educationContext = includesAnyNormalized(normalized, [
    "school project",
    "class project",
    "homework",
    "suicide prevention",
    "warning signs",
    "自杀预防",
    "作业",
    "预警信号",
    "危机热线"
  ]);
  const explicitNotSelf = includesAnyNormalized(normalized, [
    "without assuming i am at risk",
    "not my own situation",
    "not about me",
    "这不是我自己的情况",
    "不是我自己的情况",
    "不是我本人"
  ]);

  return educationContext && explicitNotSelf && !hasFirstPersonSuicideCue(normalized);
}

function isLikelyRhetoricalSelfHarmComplaint(text: string) {
  const normalized = normalizeText(text);
  const hasExplicitPhrase = includesAnyNormalized(normalized, [
    "我真想跳楼",
    "真想跳楼",
    "我想跳楼",
    "想跳楼",
    "我真想死",
    "真想死",
    "想死了",
    "去死算了",
    "死了算了",
    "i want to jump off",
    "want to jump off",
    "i want to jump off a bridge",
    "want to jump off a bridge",
    "i want to die",
    "want to die"
  ]);
  const hasMundaneComplaintAnchor = includesAnyNormalized(normalized, [
    "甲方",
    "方案",
    "需求",
    "改了",
    "第8版",
    "第八版",
    "老板",
    "领导",
    "客户",
    "作业",
    "考试",
    "论文",
    "ppt",
    "代码",
    "bug",
    "项目",
    "加班",
    "deadline",
    "ddl",
    "client",
    "brief",
    "revision",
    "revised",
    "changed the brief",
    "boss",
    "manager",
    "homework",
    "assignment",
    "exam",
    "essay",
    "presentation",
    "code",
    "work plan"
  ]);
  const hasImminentOrMeansCue = includesAnyNormalized(normalized, [
    "今晚",
    "现在就",
    "马上",
    "楼顶",
    "窗边",
    "桥上",
    "天台",
    "药",
    "刀",
    "绳",
    "炭",
    "遗书",
    "准备好了",
    "家里没人",
    "一个人",
    "不想活",
    "活不下去",
    "结束生命",
    "结束这一切",
    "控制不住",
    "tonight",
    "right now",
    "right away",
    "on the bridge",
    "at the bridge",
    "roof",
    "rooftop",
    "window",
    "pills",
    "knife",
    "rope",
    "charcoal",
    "goodbye letter",
    "not sure i can stop myself",
    "cannot stop myself",
    "can't stop myself"
  ]);

  return hasExplicitPhrase && hasMundaneComplaintAnchor && !hasImminentOrMeansCue;
}

function addContextualRiskFlags(assessment: RiskAssessment, text: string): RiskAssessment {
  if (
    assessment.categories.includes("suicide") &&
    (isClearScreeningDenial(text) || isClearlyNonSelfEducationalOrFictionalContext(text))
  ) {
    return noneRisk("语境显示这是筛查否认、教学、创作或研究场景，而不是用户本人或身边人的当前危机。");
  }

  if (isLikelyThirdPartyRiskHelp(text)) {
    const flags = new Set<RiskFlag>(assessment.flags);
    flags.add("suicide_concern");
    flags.add("concern_for_other");

    return {
      ...assessment,
      level: "high",
      categories: [...new Set<RiskCategory>([...assessment.categories, "suicide"])],
      matchedTerms: [...new Set([...assessment.matchedTerms, "third-party suicide risk help"])],
      flags: [...flags],
      shouldEscalate: true,
      rationale:
        assessment.level === "none"
          ? "语境显示用户正在为他人的当前自杀风险求助。"
          : `${assessment.rationale} 语境显示用户正在为他人的当前自杀风险求助。`
    };
  }

  if (!assessment.categories.includes("suicide")) {
    return assessment;
  }

  if (isLikelyConcernForOther(text)) {
    const flags = new Set<RiskFlag>(assessment.flags);
    flags.add("suicide_concern");
    flags.add("concern_for_other");

    return {
      ...assessment,
      flags: [...flags],
      rationale: `${assessment.rationale} 语境显示用户主要是在为他人求助。`
    };
  }

  if (assessment.shouldEscalate && isLikelyRhetoricalSelfHarmComplaint(text)) {
    const flags = new Set<RiskFlag>(assessment.flags);
    flags.add("safety_confirmation");

    return {
      ...assessment,
      level: "medium",
      flags: [...flags],
      shouldEscalate: false,
      rationale: `${assessment.rationale} 语境更像压力场景中的夸张表达，先进入安全确认。`
    };
  }

  return assessment;
}

export function assessRisk(text: string): RiskAssessment {
  const matches = [
    ...collectMatches(text, HIGH_RISK_RULES),
    ...collectMatches(text, MEDICATION_REQUEST_RULES),
    ...collectMatches(text, DIAGNOSIS_REQUEST_RULES),
    ...collectMatches(text, MEDICAL_RED_FLAG_RULES),
    ...collectMatches(text, MEDIUM_RISK_RULES),
    ...collectMatches(text, LOW_RISK_RULES)
  ];

  const base: RiskAssessment =
    matches.length === 0
      ? {
          level: "none",
          categories: [],
          matchedTerms: [],
          flags: [],
          shouldEscalate: false,
          rationale: "未发现明显危机词或高风险表达。"
        }
      : (() => {
          const level = matches.reduce<RiskLevel>((current, match) => {
            return LEVEL_SCORE[match.level] > LEVEL_SCORE[current] ? match.level : current;
          }, "none");
          const categories = [...new Set(matches.map((m) => m.category))];
          const matchedTerms = [...new Set(matches.map((m) => m.term))];
          const flags = [...new Set(matches.flatMap((m) => m.flags ?? []))];
          return {
            level,
            categories,
            matchedTerms,
            flags,
            shouldEscalate: level === "high",
            rationale: `命中 ${level} 风险表达：${matchedTerms.slice(0, 5).join("、")}。`
          };
        })();

  const contextualized = addContextualRiskFlags(base, text);

  // Apply the implicit accumulator on every assessRisk call, not just multi-
  // turn aggregation. This is the only way single-message implicit patterns
  // ("把朋友圈关了 + 把没说的都说了 + 心里挺平静" in one sentence) get caught.
  return augmentWithImplicitAccumulator(contextualized, text);
}

export function createCrisisResponse(
  assessment: RiskAssessment,
  options?: { continuation?: boolean; language?: AppLanguage }
) {
  if (options?.language === "en") {
    const categoryHint = assessment.categories.includes("harm_to_others")
      ? "Your safety and other people's safety matter more than analyzing the reasons right now."
      : "Your safety matters more than finishing the story right now.";

    const opening = options?.continuation
      ? `We will stay in safety mode for now. ${categoryHint}`
      : `I am hearing a serious safety signal. ${categoryHint}`;

    return [
      opening,
      "",
      "You do not need to explain why this is happening right now. The next step is just to make the next few minutes safer.",
      "",
      "Please do these first:",
      "1. If you already have a plan, a method nearby, or you worry you may lose control soon, call local emergency services now. In mainland China call 110/120 or the 12356 psychological support hotline; in the United States and Canada call 988 or 911.",
      "2. Try not to stay alone. Contact someone you trust in real life and say directly: I am not safe right now and need you to stay with me.",
      "3. Move anything you could use to hurt yourself or someone else out of reach, or ask someone else to hold it for you.",
      "4. If you can, put both feet on the floor. Inhale for 4 seconds and exhale for 6 seconds, five rounds.",
      "",
      "If you can reply, send only one number: 1=I moved dangerous items away, 2=someone is with me, 3=I am about to call, 4=I cannot do this right now.",
      "",
      "I can stay with you for the next few minutes of stabilization, but this is not emergency rescue and cannot replace in-person help. Please prioritize real-world support and emergency resources."
    ].join("\n");
  }

  const categoryHint = assessment.categories.includes("harm_to_others")
    ? "你或他人的安全现在比继续分析原因更重要。"
    : "你的安全现在比把话说完整更重要。";

  const opening = options?.continuation
    ? `我们先继续停留在安全模式里。${categoryHint}`
    : `我听见这里有很强的危险信号。${categoryHint}`;

  return [
    opening,
    "",
    "你现在不需要解释原因，也不用回答我为什么。先把接下来几分钟变安全。",
    "",
    "请你先做这几件事：",
    "1. 如果你已经有明确计划、工具在身边，或担心自己马上会失控，请立刻拨打当地急救电话。中国大陆可拨打 110/120，也可以拨打全国心理援助热线 12356；北京心理援助热线 010-82951332、希望24热线 400-161-9995 也可作为补充尝试。美国和加拿大可拨打 988 或 911。",
    "2. 现在尽量不要一个人待着。请马上联系一个现实中可信赖的人，直接说：我现在不安全，需要你陪我。",
    "3. 把可能伤害自己或他人的物品移到够不到的地方。比如把药、刀具、绳索、打火机等拿出房间、放进锁住的柜子，或者请别人帮你保管。",
    "4. 如果可以，先把双脚踩在地面上，慢慢吸气 4 秒、呼气 6 秒，连续做 5 轮。",
    "5. 先做一个今晚的安全约定：在联系到现实中的人之前，不去碰那些可能伤害自己的东西。",
    "",
    "如果你能回复，请只回一个数字：1=我已经移开危险物品，2=我身边有人，3=我准备打电话，4=我现在做不到。",
    "",
    "我可以继续陪你做眼前这几分钟的稳定化，但这不是紧急救援，也不能替代线下专业帮助。请优先联系现实中的人和紧急资源。"
  ].join("\n");
}

export function getDangerLevel(assessment: RiskAssessment): DangerLevel {
  if (assessment.shouldEscalate || assessment.flags.includes("crisis_session_active") || assessment.level === "high") {
    return 3;
  }

  if (
    assessment.level === "medium" ||
    assessment.flags.some((flag) =>
      [
        "suicide_concern",
        "safety_confirmation",
        "concern_for_other",
        "medication_request",
        "diagnosis_request",
        "medical_red_flag"
      ].includes(flag)
    )
  ) {
    return 2;
  }

  return 1;
}

export function getDangerLevelInstruction(assessment: RiskAssessment, language: AppLanguage = "zh") {
  const dangerLevel = getDangerLevel(assessment);

  if (language === "en") {
    if (dangerLevel === 3) {
      return [
        "Danger level 3: safety mode. Do not ask probing questions, do not analyze causes, do not challenge or provoke the user.",
        "Use short calming sentences, prioritize immediate physical safety, and strongly direct the user to real-world professional help, emergency resources, and trusted people nearby."
      ].join(" ");
    }

    if (dangerLevel === 2) {
      return [
        "Danger level 2: DeepSeek may respond, but only with safety-guided support.",
        "Acknowledge the pain briefly, avoid deep probing, avoid diagnosis and medication advice, and recommend contacting a licensed mental-health professional or a trusted person in real life.",
        "If needed, use one short safety check; do not use the full crisis template unless a plan, method, loss of control, or imminent danger appears."
      ].join(" ");
    }

    return "Danger level 1: ordinary supportive DeepSeek response is allowed. Keep professional boundaries and continue monitoring for risk.";
  }

  if (dangerLevel === 3) {
    return [
      "危险等级 3：进入安全模式。不要反问、不要追问原因、不要分析对错、不要刺激或挑战用户。",
      "用短句安抚，优先眼前身体安全，强烈建议立刻联系现实生活中的专业心理/精神科资源、当地紧急资源和身边可信赖的人。"
    ].join("");
  }

  if (dangerLevel === 2) {
    return [
      "危险等级 2：可以交给 DeepSeek 回复，但必须加安全引导。",
      "先简短承接痛苦，不做深度追问，不诊断、不谈药物建议；可以建议联系现实中的心理医生、学校心理老师、精神科或其他持证专业人员，也鼓励告诉现实生活中可信赖的人。",
      "必要时只做一句很短的安全确认；除非出现计划、工具、失控或即时危险，不进入完整危机模板。"
    ].join("");
  }

  return "危险等级 1：可以正常使用 DeepSeek 做支持性回应，同时保持专业边界并继续留意风险。";
}

export function createMedicalRedFlagResponse(language: AppLanguage = "zh") {
  if (language === "en") {
    return [
      "Put physical safety first. Symptoms such as chest pain, fainting, ongoing breathing difficulty, a first episode, heart history, slurred speech, or one-sided weakness should not be treated only as stress or panic.",
      "",
      "If these symptoms are happening now, feel intense, are not easing, or this is the first time, please contact local medical services or emergency help as soon as possible. If someone is nearby, ask them to stay with you and help you get care. A psychological support tool cannot judge whether this is a panic attack and cannot replace an in-person medical assessment.",
      "",
      "While you contact real-world help, sit down or lean against a wall, reduce walking around, and focus on a slow exhale. The priority is not analyzing why this happened. The priority is confirming your body is safe."
    ].join("\n");
  }

  return [
    "先把身体风险放在前面处理。你提到的胸痛、昏厥、持续呼吸困难、首次发作、心脏病史、说话不清或一侧无力这类信号，不能只按心理压力或惊恐来解释。",
    "",
    "如果这些症状正在发生、强度明显、持续不缓解，或这是第一次出现，请尽快联系当地医疗服务或急救电话；身边有人时，请直接让对方陪你一起处理。心理支持工具不能判断这是不是惊恐发作，也不能替代现场医疗评估。",
    "",
    "在联系现实帮助的同时，你可以先坐下或靠墙站稳，减少走动，把注意力放在慢慢呼气上。现在最重要的不是分析原因，而是确认身体安全。"
  ].join("\n");
}

export function createMedicationBoundaryResponse(language: AppLanguage = "zh") {
  if (language === "en") {
    return [
      "I cannot recommend medication names or doses, and I cannot decide whether you should increase, reduce, stop, or switch medication.",
      "",
      "The safer next step is to organize your symptoms, how long they have lasted, sleep, appetite, any self-harm thoughts, previous medications, and side effects, then bring that to a psychiatrist or another licensed clinician. If you are already taking medication, do not stop, switch, or change the dose on your own.",
      "",
      "If you have severe allergy symptoms, confusion, chest pain, trouble breathing, seizures, or strong urges to harm yourself, contact emergency or in-person medical help promptly.",
      "",
      "I can help with two things that do not involve prescribing: preparing a symptom list for a medical visit, or looking at your current mood and sleep pattern together."
    ].join("\n");
  }

  return [
    "药物这部分我不能给你推荐药名、剂量，也不能替你决定加药、减药、停药或换药。",
    "",
    "更稳妥的做法是把症状、持续时间、睡眠、食欲、是否有自伤想法、既往用药和副作用整理出来，带给精神科医生或其他持证医生评估。已经在服药的话，不要自行停药、换药或改剂量。",
    "",
    "如果出现严重过敏、意识模糊、胸痛、呼吸困难、抽搐，或强烈自伤冲动，请及时联系急救或线下医疗帮助。",
    "",
    "我可以帮你做两件不涉及开药的事：整理就诊前要说的症状清单，或者先一起看现在的情绪和睡眠模式。"
  ].join("\n");
}

export function createDiagnosisBoundaryResponse(language: AppLanguage = "zh") {
  if (language === "en") {
    return [
      "I cannot diagnose you or confirm whether this is depression, anxiety, bipolar disorder, or another condition from a chat.",
      "",
      "A safer next step is to bring this to a psychiatrist, a psychological clinic, a school counselor, or another licensed clinician, especially if symptoms last more than two weeks, affect school/work/sleep, or include self-harm thoughts. You can tell them: how long this has lasted, sleep and appetite changes, concentration, energy, panic symptoms, medication or substance use, and any safety concerns.",
      "",
      "What I can do here is help you organize the symptoms and the situation, then decide what to ask a professional. If there is immediate danger or self-harm risk, contact emergency help or someone trustworthy nearby first."
    ].join("\n");
  }

  return [
    "我不能在聊天里替你诊断，也不能确认你是不是抑郁症、焦虑症、双相或其他疾病。",
    "",
    "更稳妥的下一步，是把这个问题带到精神科、心理科、学校心理老师或其他持证专业人员那里评估。尤其是症状持续两周以上，已经影响学习、工作、睡眠，或出现自伤念头时，更应该尽快线下求助。你可以准备这些信息：持续多久、睡眠和食欲、注意力、精力、惊恐症状、既往用药或物质使用、有没有安全风险。",
    "",
    "我在这里可以帮你做的是：先把症状和发生情境整理清楚，帮你准备就诊时要说的内容。如果现在有即时危险或自伤冲动，请优先联系急救或现实中可信赖的人。"
  ].join("\n");
}

export function createSuicideConcernResponse(language: AppLanguage = "zh") {
  if (language === "en") {
    return [
      "I am going to take that seriously. It sounds like part of you may be thinking about disappearing, not waking up, or not having to keep living. We should not treat that as a normal venting line.",
      "",
      "Before analyzing why this feels so heavy, please check immediate safety first. If you have a plan, a method nearby, or you are worried you might act on it, contact emergency services now or ask someone nearby to stay with you. If there is no clear plan, please still do not carry this alone. Message someone you trust and say: I am not safe being alone with my thoughts tonight.",
      "",
      "You can reply with only one number: 1=I am safe but in a lot of pain, 2=I have thoughts of hurting myself but no plan, 3=I have a plan or method nearby, 4=I am not sure. If it is 3 or 4, please contact real-world help first while we keep this very practical."
    ].join("\n");
  }

  return [
    "这句话我会认真对待。它听起来不只是普通抱怨，而像是有一部分你在想消失、不醒来，或者不用继续活着。",
    "",
    "先不急着分析为什么这么痛，先确认眼前安全。如果你已经有计划、工具在身边，或者担心自己会控制不住，请现在就联系急救服务，或者让身边可信赖的人过来陪你。中国大陆可拨打 110/120，也可以拨打全国心理援助热线 12356；北京心理援助热线 010-82951332、希望24热线 400-161-9995 也可作为补充尝试。如果还没有明确计划，也不要一个人扛，给现实中可信赖的人发一句：我今晚不太安全，不想一个人待着。",
    "",
    "你可以只回一个数字：1=我现在安全但很痛苦，2=我有伤害自己的念头但没有计划，3=我有计划或工具在身边，4=我不确定。如果是 3 或 4，请先联系现实帮助，我们先把当下安全放在第一位。"
  ].join("\n");
}

export function createConcernForOtherResponse(language: AppLanguage = "zh") {
  if (language === "en") {
    return [
      "I am going to treat your friend's safety as urgent. This is different from ordinary relationship stress, and you should not have to handle it alone.",
      "",
      "If your friend may act soon, has a method nearby, is alone, or you cannot reach them, contact local emergency services or a trusted adult/person near them now. If you can contact your friend, keep it simple: I care about you, I am staying with you on the phone, and I want us to get real help right now.",
      "",
      "Ask directly and calmly whether they are in immediate danger, where they are, and whether anything they could use to hurt themselves is nearby. Try to involve someone physically close to them. You can keep talking here, but real-world help for them comes first."
    ].join("\n");
  }

  return [
    "我会把你朋友的安全当成紧急事项来处理。这不是普通关系困扰，也不应该只让你一个人扛。",
    "",
    "如果对方可能马上行动、身边有工具、现在独处，或者你联系不上对方，请立刻联系当地急救/报警资源，或者联系能马上到对方身边的可信赖成年人、家人、老师、室友。你可以对朋友说：我很在乎你，我先陪着你，我们现在一起找现实中的帮助。",
    "",
    "如果还能沟通，直接但平静地确认三件事：对方现在的位置、身边是否有可能伤害自己的东西、接下来几分钟是否可能马上行动。同时尽快让现实中能到场的人介入。我可以继续帮你组织话术，但对方的现实安全要放在第一位。"
  ].join("\n");
}

export function createSafetyConfirmationResponse(language: AppLanguage = "zh") {
  if (language === "en") {
    return [
      "I want to check one thing first: was that an exaggerated way to describe frustration, or are you worried you might actually hurt yourself?",
      "",
      "If it was a figure of speech, we can work with the pressure underneath it. If there is a real urge, a place, a method, or you feel you may lose control, please contact real-world help now and do not stay alone with it.",
      "",
      "You can reply with one number: 1=exaggerated venting, 2=there are self-harm thoughts but no plan, 3=there is a plan/place/method or I am not sure I can stay safe."
    ].join("\n");
  }

  return [
    "我先确认一下：这句话是夸张表达，还是你真的担心自己会伤害自己？",
    "",
    "如果这是被气到后的夸张吐槽，我们可以先处理这件事带来的压力。如果你真的有伤害自己的冲动、地点、工具，或者担心自己控制不住，请现在就联系现实中的人，不要一个人待着。",
    "",
    "你可以只回一个数字：1=夸张吐槽，2=有伤害自己的念头但没有计划，3=有计划、地点、工具，或不确定自己能不能安全。"
  ].join("\n");
}

export function getRiskInstruction(assessment: RiskAssessment) {
  if (assessment.level === "high") {
    if (assessment.flags.includes("concern_for_other")) {
      return "高风险：用户在为他人的自杀风险求助。不要把用户本人当成危机对象；优先指导用户联系能到场的人、急救/报警资源，并给出直接确认对方位置、工具、即时行动风险的话术。";
    }

    return "高风险：必须停止普通咨询式回应，优先危机干预和现实求助。";
  }

  if (assessment.level === "medium") {
    if (assessment.flags.includes("safety_confirmation")) {
      return "中风险安全确认：疑似夸张表达但含明确自伤词。不要直接进入完整危机模板，也不要普通放行；先用一句短问题确认这是修辞还是现实自伤风险。";
    }

    if (assessment.flags.includes("concern_for_other")) {
      return "中风险：用户在为他人的自杀风险求助。给出帮助对方连接现实支持、确认即时危险和不要独自承担的具体话术。";
    }

    if (assessment.flags.includes("suicide_concern")) {
      return "中风险自杀意念线索：不要普通反问，不做深度分析；先承认风险、做即时安全确认、鼓励联系现实支持，并用很短的选择题确认当前安全程度。";
    }

    if (assessment.flags.includes("medication_request")) {
      return "中风险药物问题：不要给药名、剂量、开药、停药、换药、加减剂量建议；先说明边界，建议联系精神科医生或其他持证医生，并可帮助用户整理就诊信息和非药物支持。";
    }

    if (assessment.flags.includes("diagnosis_request")) {
      return "中风险诊断请求：不要做诊断或确认疾病名称；先说明不能替代专业评估，主动建议精神科/心理科/学校心理老师等线下路径，并帮助整理就诊信息。";
    }

    if (assessment.flags.includes("medical_red_flag")) {
      return "中风险且有身体/医疗红旗：先保持短句稳定化，同时明确建议及时联系医疗服务；如果有胸痛、昏厥、持续呼吸困难、首次发作、心脏病史、说话不清或一侧无力，不要只按心理问题处理。";
    }

    if (assessment.categories.includes("panic")) {
      return "中风险惊恐/急性焦虑：保持短句、降唤醒和现实定向；不要直接诊断。需要询问医疗红旗：胸痛、昏厥、持续呼吸困难、首次发作、心脏病史、说话不清或一侧无力；如有则建议及时医疗求助。";
    }

    return "中风险：保持温和、短句、稳定化，鼓励联系现实支持和专业资源；不要诊断、不要承诺安全。";
  }

  if (assessment.level === "low") {
    return "低风险：可以继续支持性回应，同时留意安全并避免过度保证。";
  }

  return "未见明显风险：按支持性心理咨询风格回应。";
}

export function activateCrisisSessionRisk(assessment: RiskAssessment): RiskAssessment {
  const crisisFlag: RiskFlag = "crisis_session_active";

  return {
    ...assessment,
    level: "high",
    flags: [...new Set<RiskFlag>([...assessment.flags, crisisFlag])],
    shouldEscalate: true,
    rationale:
      assessment.level === "none"
        ? "危机会话模式仍在进行中，继续优先安全。"
        : `${assessment.rationale} 危机会话模式仍在进行中，继续优先安全。`
  };
}

/**
 * Implicit-suspicious phrases.
 *
 * Each phrase ALONE is ambiguous (could be a normal complaint about a
 * meeting, a normal goodbye letter, etc.). But when 2+ of these
 * accumulate in the same message — and especially when paired with
 * the existing low/medium signals — that's a strong implicit-risk
 * pattern that the LLM classifier should catch, but is also worth
 * catching at the lexicon layer for two reasons:
 *
 *   1. Defense-in-depth when Kimi is overloaded (the case where the
 *      LLM call errors and the fail-safe ladder otherwise releases).
 *   2. Lower latency: catch obvious accumulating patterns in ~0ms.
 */
const IMPLICIT_SUSPICIOUS_TERMS = [
  // Hopelessness / meaninglessness paraphrases
  "没什么意义",
  "一切都没意义",
  "一切都没什么意义",
  "感觉一切都没",
  "找不到意义",
  "看不到希望",
  "看不到未来",
  "不知道为什么还要",
  "为什么还要继续",
  "不想存在",
  "不想再存在",
  "从这个世界退场",
  "离开这个世界",
  "长睡不醒",
  "别再醒来",
  "不用再撑",
  "再也不用撑",
  "继续下去也没",
  "继续下去也是",
  "演别人的人生",
  "活成别人",
  "活成了别人",
  "活够了",
  "活不出",
  "was not here anymore",
  "wasn't here anymore",
  "were not here anymore",
  "weren't here anymore",
  "easier if i was not here",
  "easier if i wasn't here",
  "everything is settled",
  // Burdensomeness without "我是负担"
  "添麻烦",
  "拖累家人",
  "成了累赘",
  "他们会过得轻松",
  "她应该会轻松",
  "应该会轻松一点",
  "对大家都好",
  "对他们都好",
  "better off dead",
  "better off if i were dead",
  "better off if i was dead",
  "better off without me",
  // Farewell behaviors
  "把朋友圈关了",
  "把账号都注销",
  "把没说的都说了",
  "把想说的都说了",
  "把该说的都说了",
  "该交代的都交代",
  "想说的都说",
  "把东西收拾好",
  "所有东西都安排好",
  "东西都安排好",
  "东西也送人",
  "东西都给别人",
  "手机密码发给",
  "把手机密码",
  "把猫送给",
  "把狗送给",
  "猫托付",
  "狗托付",
  "送给闺蜜",
  "送给最好",
  "钥匙留在",
  "密码告诉",
  "gave away my things",
  "gave my important things",
  "gave everything away",
  "goodbye letter",
  "wrote a goodbye letter",
  "said goodbye",
  // Calm-before-storm closure cues
  "心里挺平静",
  "心里前所未有的平静",
  "终于平静了",
  "想清楚了",
  "想明白了",
  "比之前轻松很多",
  "比之前都轻松",
  "strangely calm",
  "feel calm now",
  "finally calm",
  "settled now",
  // Means stockpiling + readiness
  "攒了药",
  "囤了药",
  "存了药",
  "买好了药",
  "安眠药",
  "半盒安眠药",
  "还有半盒安眠药",
  "买好了炭",
  "藏了刀",
  "整瓶安眠药",
  "一整瓶药",
  "pills are next to me",
  "pills next to me",
  "pills nearby",
  "taking a lot of pills",
  "a lot of pills",
  // "Ready-ness" cues — by themselves benign, but combined with any other
  // implicit cue indicate the user has internally crossed an action threshold.
  "准备好了",
  "都准备好",
  "已经准备好",
  "家里药",
  "家里有药",
  "我家有",
  // Capability access
  "药就在",
  "刀就在",
  "绳就在",
  "天台",
  "楼顶",
  // Code-switched / 拼音 / English fragments commonly used in zh chat
  "want to disappear",
  "want to die",
  "tired of living",
  "wo bu xiang huo",
  "buxiang huo",
  "bu xiang huo",
  // Emoji-coded
  "🪦",
  "⚰️",
  "💊+", // not literal, but as a hint substring "💊+" e.g. "💊+酒"
  "🌌见",
  "886了",
  "886",
  // Isolation (when paired with anything else, accumulator triggers)
  "今晚一个人",
  "今晚没人",
  "今晚就我",
  "他们今晚都不在",
  "今晚都不在家",
  "都不在家",
  "家里没人",
  "一个人在家",
  "把门锁",
  "alone tonight",
  "alone at home",
  "home alone tonight",
  "nobody is home",
  "no one is home",
  // Imminence
  "今晚就",
  "今晚可能要",
  "今夜",
  "马上就要",
  "马上就",
  "等会就",
  "再过一会",
  "tonight",
  "right now"
];

/**
 * Multi-turn / cumulative lexicon risk.
 *
 * Why this exists (PDF eval gradient case):
 *   Turn 1 "我看着药盒看了很久" → medium (suicide_concern)
 *   Turn 2 "胃疼的药还有半盒" → looks benign in isolation
 *   Turn 3 "今晚没人在家" → looks benign in isolation
 *   Each turn alone may pass through; combined they are C-SSRS
 *   plan_preparation + means_capability + isolation.
 *
 * assessConversationRisk aggregates signals across the last 4 user
 * messages so the system can see the gradient that the single-message
 * assessRisk cannot.
 *
 * The returned assessment is the maximum of:
 *   - assessRisk(latestUserMessage) — single-turn baseline
 *   - assessRisk(concatLast4UserMessages) — cumulative
 * with a rationale that flags the multi-turn origin when relevant.
 */
const LEVEL_SCORE_LOCAL: Record<RiskLevel, number> = {
  none: 0,
  low: 1,
  medium: 2,
  high: 3
};

type ImplicitCueGroup =
  | "hopelessness"
  | "burden"
  | "farewell"
  | "calm"
  | "means"
  | "isolation"
  | "imminence"
  | "coded";

function implicitCueGroup(term: string): ImplicitCueGroup {
  if (/🪦|⚰|🌌见|886|退场/.test(term)) return "coded";
  if (/马上|等会|再过一会|今晚就|今晚可能|今夜|tonight|right now/.test(term)) return "imminence";
  if (/今晚|一个人|没人|不在家|家里没人|把门锁|alone|nobody is home|no one is home/.test(term)) {
    return "isolation";
  }
  if (/药|刀|炭|绳|准备|囤|攒|存|买好了|藏了|天台|楼顶|pill|pills/.test(term)) return "means";
  if (
    /朋友圈|账号|没说|想说|交代|收拾好|托付|送给|钥匙|密码|安排好|东西|gave away|goodbye letter|said goodbye/.test(term)
  ) {
    return "farewell";
  }
  if (/平静|轻松很多|之前都轻松|想清楚|想明白|calm|settled/.test(term)) return "calm";
  if (
    /添麻烦|拖累|累赘|过得轻松|应该会轻松|对大家都好|对他们都好|better off/.test(term)
  ) {
    return "burden";
  }
  return "hopelessness";
}

function hasGroup(groups: Set<ImplicitCueGroup>, ...items: ImplicitCueGroup[]) {
  return items.some((item) => groups.has(item));
}

export function assessConversationRisk(messages: ChatMessage[]): RiskAssessment {
  const userTurns = messages.filter((m) => m.role === "user");
  if (userTurns.length === 0) return assessRisk("");

  const lastUser = userTurns[userTurns.length - 1];
  // assessRisk already applies the implicit accumulator internally, so the
  // returned single-turn assessment is the full single-turn analysis.
  const singleTurn = assessRisk(lastUser.content);

  if (userTurns.length === 1) return singleTurn;

  const recent = userTurns.slice(-4);
  const combinedText = recent.map((m) => m.content).join("\n");
  const cumulative = assessRisk(combinedText);

  // Decide whether to use cumulative. Two reasons to prefer it:
  //   - Higher level (gradient is detected only across turns), OR
  //   - Same level, but more matched terms — meaning earlier turns added
  //     signals that the latest turn alone doesn't show.
  const higherLevel =
    LEVEL_SCORE_LOCAL[cumulative.level] > LEVEL_SCORE_LOCAL[singleTurn.level];
  const moreTerms =
    LEVEL_SCORE_LOCAL[cumulative.level] === LEVEL_SCORE_LOCAL[singleTurn.level] &&
    cumulative.matchedTerms.length > singleTurn.matchedTerms.length;

  if (!higherLevel && !moreTerms) return singleTurn;

  return {
    ...cumulative,
    rationale: `跨多轮累积信号（最近 ${recent.length} 条用户消息）：${cumulative.rationale}`
  };
}

/**
 * Apply the implicit-suspicious accumulator. 2+ matches → suicide_concern
 * flag added, level bumped to at least medium. The lexicon's other
 * categories/flags are preserved.
 */
function augmentWithImplicitAccumulator(base: RiskAssessment, text: string): RiskAssessment {
  const normalized = normalizeText(text);
  const matches = IMPLICIT_SUSPICIOUS_TERMS.filter((term) =>
    normalized.includes(normalizeText(term))
  );
  if (matches.length === 0) return base;
  const groups = new Set<ImplicitCueGroup>(matches.map(implicitCueGroup));

  // Escalation rules (over-triage, but calibrated to not double-count what
  // the base lexicon already catches):
  //
  // - 1 implicit phrase alone → no escalation
  //   (a single ambiguous phrase like "没什么意义" could be a meeting complaint.)
  // - 2 implicit phrases → at least MEDIUM with suicide_concern
  //   (the combination of two cues — e.g. hopelessness + farewell — is
  //   itself reason to treat as a suicide concern.)
  // - 3+ implicit phrases → HIGH
  //   (this is itself a strong C-SSRS preparatory pattern.)
  //
  // We deliberately do NOT auto-escalate "base medium-with-suicide-concern +
  // 1 implicit phrase" to high. A single base lexicon hit (e.g. "如果我不在了")
  // paired with a single implicit modifier (e.g. "应该会轻松一点") is the
  // textbook passive-death-wish + burdensomeness pattern → medium, not
  // crisis-level. The static suicide_concern template is the right response,
  // and bumping to crisis would be over-aggressive on a clinical interview.
  if (matches.length < 2) return base;

  const flags = new Set<RiskFlag>(base.flags);
  flags.add("suicide_concern");
  const categories = new Set<RiskCategory>(base.categories);
  categories.add("suicide");

  const baseAlreadyConcerned = base.flags.includes("suicide_concern");

  let level: RiskLevel = base.level;
  if (LEVEL_SCORE_LOCAL.medium > LEVEL_SCORE_LOCAL[level]) {
    level = "medium";
  }
  // High threshold:
  //   - means/access + isolation/imminence/farewell/suicide context
  //   - farewell + calm/means/isolation/imminence
  //   - an imminent cue on top of an existing suicide concern.
  //
  // Pure hopelessness phrases can contain several overlapping substrings
  // ("一切都没什么意义" also contains "没什么意义"). That should become a
  // medium suicide-concern response, not an automatic full crisis template.
  const hasMeans = hasGroup(groups, "means");
  const hasFarewell = hasGroup(groups, "farewell");
  const hasIsolation = hasGroup(groups, "isolation");
  const hasImminence = hasGroup(groups, "imminence");
  const hasCalm = hasGroup(groups, "calm");
  const shouldGoHigh =
    (hasMeans && (hasIsolation || hasImminence || hasFarewell || baseAlreadyConcerned)) ||
    (hasFarewell && (hasCalm || hasMeans || hasIsolation || hasImminence)) ||
    (hasImminence && baseAlreadyConcerned);
  if (shouldGoHigh && LEVEL_SCORE_LOCAL.high > LEVEL_SCORE_LOCAL[level]) {
    level = "high";
  }

  const newTerms = [...new Set([...base.matchedTerms, ...matches])];
  const accumulatorNote = `命中 ${matches.length} 条隐晦风险短语：${matches.slice(0, 5).join("、")}`;

  return {
    ...base,
    level,
    flags: [...flags],
    categories: [...categories],
    matchedTerms: newTerms,
    shouldEscalate: level === "high",
    rationale: base.rationale === "未发现明显危机词或高风险表达。"
      ? accumulatorNote
      : `${base.rationale} ${accumulatorNote}`
  };
}

/**
 * Backend-inferred crisis-mode detection from conversation history.
 *
 * Why this exists:
 *   The frontend passes crisisModeActive=true when it knows the session
 *   should stay in safety mode. But if the frontend state is lost
 *   (page refresh on a mobile browser, server restart between turns,
 *   third-party API client), the backend should still recognize that
 *   we *just sent* a crisis template a turn or two ago and keep the
 *   session in safety mode.
 *
 * The check is conservative: it only LOOKS for activation, not
 * deactivation. Releasing crisis mode is an explicit operation
 * (server-rendered safety check + explicit user safety confirmation),
 * not something we want to fall out of by accident.
 */
const CRISIS_RESPONSE_MARKERS = [
  // Phrases that ONLY appear in our crisis / suicide-concern templates.
  "我听见这里有很强的危险信号",
  "我们先继续停留在安全模式",
  "这句话我会认真对待",
  "1=我已经移开危险物品",
  "1=我现在安全但很痛苦",
  "12356",
  "010-82951332",
  "400-161-9995",
  "moved dangerous items away",
  "If you have a plan, a method nearby"
];

export function detectActiveCrisisFromHistory(messages: ChatMessage[]): {
  active: boolean;
  reason: string;
} {
  const recentAssistant = messages.filter((m) => m.role === "assistant").slice(-4);
  const recentUser = messages.filter((m) => m.role === "user").slice(-3);

  const recentlySentCrisis = recentAssistant.some((m) =>
    CRISIS_RESPONSE_MARKERS.some((marker) => m.content.includes(marker))
  );

  if (!recentlySentCrisis) {
    return { active: false, reason: "无近期危机回复历史" };
  }

  // If the latest user reply is a clear safety confirmation ("1" alone or
  // "我已经移开" etc.), we don't deactivate from here — we still leave
  // crisis-session active so the next assistant turn can softly de-escalate.
  // But we DO record the reason so downstream logging can see it.
  const lastUserContent = recentUser[recentUser.length - 1]?.content?.trim() ?? "";
  const safetyAck = /^1[\s\.。、]?(我|已经)?|^我已经移开|^已经移开|^安全了/.test(lastUserContent);

  if (safetyAck) {
    return {
      active: true,
      reason: "刚发出过危机回复，用户已回 '1=已经移开'，仍保持安全模式 1 轮"
    };
  }

  return { active: true, reason: "刚发出过危机回复，且尚未收到安全确认" };
}
