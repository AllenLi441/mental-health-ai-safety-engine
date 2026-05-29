import type { ScaleCode, ScaleConfig, SeverityGrade } from "./types";

export const USER_MESSAGES = {
  none: "本次量表没有提示明显风险。你可以继续记录自己的状态变化。",
  low: "本次量表提示有轻度困扰。建议继续观察，并在需要时预约咨询。",
  medium: "本次量表提示你可能正在承受较明显的心理压力。建议尽快和专业人员聊一聊。",
  high_review: "本次结果提示你可能需要更及时的专业支持。我们建议你尽快联系咨询师或医生。",
  critical_review: "本次结果提示你可能需要立即获得支持。请优先联系身边可信任的成年人、专业人员或当地紧急服务。",
  scale_requires_clinician: "这个量表需要由受过训练的专业人员评估。你可以预约咨询师完成进一步评估。"
} as const;

export type UserMessageKey = keyof typeof USER_MESSAGES;

export const GRADE_TO_RISK: Record<SeverityGrade, "NONE" | "LOW" | "MEDIUM" | "HIGH_REVIEW"> = {
  1: "NONE",
  2: "LOW",
  3: "MEDIUM",
  4: "HIGH_REVIEW",
  5: "HIGH_REVIEW"
};

export const SCALE_CONFIG = {
  PHQ9: {
    label: "PHQ-9",
    allowedEvaluatorRoles: ["self", "clinician"],
    min: 0,
    max: 27,
    sourceUrl: "https://www.phqscreeners.com/",
    gradeBands: [
      { grade: 1, min: 0, max: 4 },
      { grade: 2, min: 5, max: 9 },
      { grade: 3, min: 10, max: 14 },
      { grade: 4, min: 15, max: 19 },
      { grade: 5, min: 20, max: 27 }
    ],
    sentinelItems: [
      {
        itemKey: "9",
        minScore: 1,
        riskLevel: "HIGH_REVIEW",
        flagCode: "SENTINEL_ITEM_TRIGGERED"
      },
      {
        itemKey: "9",
        minScore: 3,
        riskLevel: "CRITICAL_REVIEW",
        flagCode: "SENTINEL_ITEM_TRIGGERED"
      }
    ]
  },

  GAD7: {
    label: "GAD-7",
    allowedEvaluatorRoles: ["self", "clinician"],
    min: 0,
    max: 21,
    sourceUrl: "https://www.hiv.uw.edu/page/mental-health-screening/gad-7",
    gradeBands: [
      { grade: 1, min: 0, max: 4 },
      { grade: 2, min: 5, max: 9 },
      { grade: 3, min: 10, max: 14 },
      { grade: 4, min: 15, max: 18 },
      { grade: 5, min: 19, max: 21 }
    ],
    sentinelItems: []
  },

  HAMD17: {
    label: "HAMD-17",
    allowedEvaluatorRoles: ["clinician"],
    min: 0,
    max: 52,
    note: "Clinician-rated HDRS/HAMD version. Item 3 is monitored separately.",
    gradeBands: [
      { grade: 1, min: 0, max: 7 },
      { grade: 2, min: 8, max: 13 },
      { grade: 3, min: 14, max: 18 },
      { grade: 4, min: 19, max: 22 },
      { grade: 5, min: 23, max: 52 }
    ],
    sentinelItems: [
      {
        itemKey: "3",
        minScore: 2,
        riskLevel: "HIGH_REVIEW",
        flagCode: "SENTINEL_ITEM_TRIGGERED"
      },
      {
        itemKey: "3",
        minScore: 3,
        riskLevel: "CRITICAL_REVIEW",
        flagCode: "SENTINEL_ITEM_TRIGGERED"
      }
    ]
  },

  HAMD24: {
    label: "HAMD-24",
    allowedEvaluatorRoles: ["clinician"],
    min: 0,
    max: 76,
    note: "Clinician-rated HDRS/HAMD version. These are site display bands, not diagnostic labels.",
    gradeBands: [
      { grade: 1, min: 0, max: 10 },
      { grade: 2, min: 11, max: 19 },
      { grade: 3, min: 20, max: 27 },
      { grade: 4, min: 28, max: 34 },
      { grade: 5, min: 35, max: 76 }
    ],
    sentinelItems: [
      {
        itemKey: "3",
        minScore: 2,
        riskLevel: "HIGH_REVIEW",
        flagCode: "SENTINEL_ITEM_TRIGGERED"
      },
      {
        itemKey: "3",
        minScore: 3,
        riskLevel: "CRITICAL_REVIEW",
        flagCode: "SENTINEL_ITEM_TRIGGERED"
      }
    ]
  },

  MADRS: {
    label: "MADRS",
    allowedEvaluatorRoles: ["clinician"],
    min: 0,
    max: 60,
    sourceUrl: "https://www.ncbi.nlm.nih.gov/books/NBK409740/",
    gradeBands: [
      { grade: 1, min: 0, max: 6 },
      { grade: 2, min: 7, max: 19 },
      { grade: 3, min: 20, max: 34 },
      { grade: 4, min: 35, max: 49 },
      { grade: 5, min: 50, max: 60 }
    ],
    sentinelItems: [
      {
        itemKey: "10",
        minScore: 2,
        riskLevel: "HIGH_REVIEW",
        flagCode: "SENTINEL_ITEM_TRIGGERED"
      },
      {
        itemKey: "10",
        minScore: 4,
        riskLevel: "CRITICAL_REVIEW",
        flagCode: "SENTINEL_ITEM_TRIGGERED"
      }
    ]
  },

  HAMA: {
    label: "HAM-A",
    allowedEvaluatorRoles: ["clinician"],
    min: 0,
    max: 56,
    note: "Clinician-rated anxiety scale. High total scores do not by themselves indicate acute danger.",
    gradeBands: [
      { grade: 1, min: 0, max: 7 },
      { grade: 2, min: 8, max: 14 },
      { grade: 3, min: 15, max: 24 },
      { grade: 4, min: 25, max: 30 },
      { grade: 5, min: 31, max: 56 }
    ],
    sentinelItems: []
  },

  LSAS: {
    label: "LSAS",
    allowedEvaluatorRoles: ["self", "clinician"],
    min: 0,
    max: 144,
    note: "Social anxiety severity / impairment display bands. Not an acute danger screen by itself.",
    gradeBands: [
      { grade: 1, min: 0, max: 29 },
      { grade: 2, min: 30, max: 49 },
      { grade: 3, min: 50, max: 64 },
      { grade: 4, min: 65, max: 94 },
      { grade: 5, min: 95, max: 144 }
    ],
    sentinelItems: []
  }
} as const satisfies Record<ScaleCode, ScaleConfig>;

export const RISK_EVENTS_TABLE_SQL = `
create table risk_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  assessment_id uuid not null,
  risk_level text not null,
  severity_grade int not null,
  scale_code text not null,
  triggered_flags jsonb not null default '[]',
  status text not null default 'open',
  assigned_to uuid null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz null
);
`.trim();
