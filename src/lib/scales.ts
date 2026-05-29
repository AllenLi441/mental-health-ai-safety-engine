import { assessRisk } from "./mentalHealth/riskEngine";
import type { EvaluatorRole, ScaleCode as MentalHealthScaleCode } from "./mentalHealth/types";
import type { ScaleId, ScaleResult } from "./types";

export type ScaleDefinition = {
  id: ScaleId;
  name: string;
  intro: string;
  sourceName: string;
  sourceUrl: string;
  windowDays: number;
  options: { label: string; value: number }[];
  items: string[];
  scoringBands: { min: number; max: number; label: string; guidance: string }[];
  safetyItemIndex?: number;
  mentalHealthScaleCode?: MentalHealthScaleCode;
  scoring: (total: number) => string;
  trigger: string[];
};

const FOUR_POINT_OPTIONS = [
  { label: "完全不会", value: 0 },
  { label: "好几天", value: 1 },
  { label: "一半以上的日子", value: 2 },
  { label: "几乎每天", value: 3 }
];

const FIVE_POINT_OPTIONS = [
  { label: "无", value: 0 },
  { label: "轻度", value: 1 },
  { label: "中度", value: 2 },
  { label: "重度", value: 3 },
  { label: "极重度", value: 4 }
];

export const SCALES: ScaleDefinition[] = [
  {
    id: "PHQ-9",
    name: "PHQ-9 抑郁筛查",
    intro: "回想最近两周，你被以下问题困扰的频率。",
    sourceName: "PHQ Screeners / Pfizer PHQ-9",
    sourceUrl: "https://www.phqscreeners.com/",
    windowDays: 14,
    options: FOUR_POINT_OPTIONS,
    mentalHealthScaleCode: "PHQ9",
    items: [
      "做事时提不起劲或没有兴趣",
      "感到心情低落、沮丧或绝望",
      "入睡困难、睡不安稳或睡眠过多",
      "感觉疲倦或没有活力",
      "食欲不振或吃太多",
      "觉得自己很糟，或觉得自己是个失败者，或让自己或家人失望",
      "对事物专注有困难，例如看报纸或看电视",
      "动作或说话速度缓慢到别人已经察觉？或正好相反，烦躁或坐立不安、动来动去的情况更胜于平常",
      "有不如死掉或用某种方式伤害自己的念头"
    ],
    scoringBands: [
      { min: 0, max: 4, label: "极轻或正常范围", guidance: "继续观察；如果痛苦持续或影响生活，可以考虑寻求支持。" },
      { min: 5, max: 9, label: "轻度抑郁倾向", guidance: "建议关注睡眠、活动和现实支持；若持续两周以上可咨询专业人员。" },
      { min: 10, max: 14, label: "中度抑郁倾向", guidance: "建议联系心理医生、学校心理老师、精神科或其他持证专业人员进一步评估。" },
      { min: 15, max: 19, label: "中重度抑郁倾向", guidance: "建议尽快预约线下专业评估，并告诉现实中可信赖的人。" },
      { min: 20, max: 27, label: "重度抑郁倾向", guidance: "建议尽快联系线下专业帮助；如果有自伤风险，优先联系紧急资源和身边的人。" }
    ],
    safetyItemIndex: 8,
    scoring(total) {
      return scoreFromBands(total, this.scoringBands);
    },
    trigger: [
      "低落",
      "抑郁",
      "没意思",
      "麻木",
      "提不起劲",
      "没动力",
      "绝望",
      "沮丧",
      "空虚",
      "兴趣",
      "没有兴趣",
      "不想做事",
      "疲惫",
      "内疚",
      "没价值",
      "想死",
      "活不下去",
      "depressed",
      "depression",
      "low mood",
      "no interest",
      "hopeless",
      "numb",
      "empty",
      "no motivation",
      "worthless",
      "guilty",
      "fatigue",
      "tired",
      "want to die",
      "suicidal",
      "self harm"
    ]
  },
  {
    id: "GAD-7",
    name: "GAD-7 焦虑筛查",
    intro: "回想最近两周，你被以下问题困扰的频率。",
    sourceName: "PHQ Screeners / Pfizer GAD-7",
    sourceUrl: "https://www.phqscreeners.com/",
    windowDays: 14,
    options: FOUR_POINT_OPTIONS,
    mentalHealthScaleCode: "GAD7",
    items: [
      "感觉紧张、焦虑或急躁",
      "无法停止或控制担忧",
      "对各种各样的事情过度担忧",
      "很难放松下来",
      "心绪不宁以至于很难坐定",
      "变得容易烦恼或急躁",
      "因为感觉好像有什么可怕的事情会发生而害怕"
    ],
    scoringBands: [
      { min: 0, max: 4, label: "正常范围", guidance: "继续观察压力和睡眠变化。" },
      { min: 5, max: 9, label: "轻度焦虑", guidance: "可以先做低负担稳定化和压力拆分；持续影响生活时建议咨询专业人员。" },
      { min: 10, max: 14, label: "中度焦虑", guidance: "建议联系心理医生、学校心理老师或其他持证专业人员进一步评估。" },
      { min: 15, max: 21, label: "重度焦虑", guidance: "建议尽快寻求线下专业评估；若伴随医疗红旗或失控感，优先联系现实帮助。" }
    ],
    scoring(total) {
      return scoreFromBands(total, this.scoringBands);
    },
    trigger: [
      "焦虑",
      "紧张",
      "担心",
      "心慌",
      "停不下来",
      "害怕",
      "压力",
      "anxiety",
      "anxious",
      "worry",
      "worried",
      "nervous",
      "tense",
      "panic",
      "fear",
      "scared"
    ]
  },
  {
    id: "ISI",
    name: "ISI 失眠严重程度",
    intro: "回想最近两周的睡眠情况。",
    sourceName: "Insomnia Severity Index",
    sourceUrl: "https://pubmed.ncbi.nlm.nih.gov/15124706/",
    windowDays: 14,
    options: FIVE_POINT_OPTIONS,
    items: [
      "入睡困难的严重程度",
      "维持睡眠困难的严重程度",
      "比期望时间过早醒来的严重程度",
      "对当前睡眠模式的满意程度（0=非常满意，4=非常不满意）",
      "睡眠问题对日间功能（疲劳、专注、记忆、情绪等）的干扰程度",
      "他人能注意到你睡眠问题影响生活质量的程度",
      "对当前睡眠问题的担忧或痛苦程度"
    ],
    scoringBands: [
      { min: 0, max: 7, label: "无明显失眠", guidance: "继续观察睡眠节律。" },
      { min: 8, max: 14, label: "亚临床失眠", guidance: "可以先调整作息线索和睡前刺激；持续影响生活时建议咨询专业人员。" },
      { min: 15, max: 21, label: "中度临床失眠", guidance: "建议联系医生、心理医生或睡眠门诊进一步评估。" },
      { min: 22, max: 28, label: "重度临床失眠", guidance: "建议尽快联系线下医疗或心理专业人员；不要自行加减药。" }
    ],
    scoring(total) {
      return scoreFromBands(total, this.scoringBands);
    },
    trigger: [
      "失眠",
      "睡不着",
      "早醒",
      "入睡",
      "熬夜",
      "半夜醒",
      "睡眠",
      "睡",
      "凌晨",
      "困",
      "insomnia",
      "sleep",
      "can't sleep",
      "cannot sleep",
      "wake up",
      "early waking",
      "sleepless"
    ]
  }
];

function scoreFromBands(total: number, bands: ScaleDefinition["scoringBands"]) {
  return bands.find((band) => total >= band.min && total <= band.max)?.label ?? "无法解释分数";
}

export function getScaleById(id: ScaleId) {
  return SCALES.find((scale) => scale.id === id);
}

export function suggestScale(text: string): ScaleId | null {
  if (!text) return null;
  const normalized = text.toLowerCase();
  const ranked = SCALES.map((scale) => ({
    id: scale.id,
    score: scale.trigger.filter((term) => normalized.includes(term)).length
  }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return ranked[0]?.id ?? null;
}

export function scoreScale(id: ScaleId, answers: number[]): ScaleResult | null {
  const definition = getScaleById(id);
  if (!definition) return null;
  if (answers.length !== definition.items.length) return null;
  if (answers.some((value) => !Number.isFinite(value) || value < 0 || value > Math.max(...definition.options.map((option) => option.value)))) {
    return null;
  }

  const total = answers.reduce((sum, value) => sum + (Number.isFinite(value) ? value : 0), 0);
  const completedAt = new Date().toISOString();
  const alerts: string[] = [];
  const itemScores = Object.fromEntries(answers.map((value, index) => [String(index + 1), value]));
  const evaluatorRole: EvaluatorRole = "self";
  const riskAssessment = definition.mentalHealthScaleCode
    ? assessRisk({
        userId: "anonymous-local-user",
        scaleCode: definition.mentalHealthScaleCode,
        evaluatorRole,
        totalScore: total,
        itemScores,
        submittedAt: completedAt
      })
    : undefined;

  if (typeof definition.safetyItemIndex === "number" && (answers[definition.safetyItemIndex] ?? 0) > 0) {
    alerts.push("PHQ-9 第 9 题为阳性：需要优先做安全确认，并建议联系现实支持或专业人员。");
  }

  return {
    id,
    total,
    severity: definition.scoring(total),
    answers,
    alerts,
    riskAssessment,
    completedAt
  };
}
