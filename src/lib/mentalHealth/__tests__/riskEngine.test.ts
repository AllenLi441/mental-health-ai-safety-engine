import { describe, expect, it } from "vitest";
import {
  assessRisk,
  createRiskEventDraft,
  createRiskNotificationMessage,
  mapFreeTextRiskCategory
} from "../riskEngine";
import type { ScaleResultInput } from "../types";

function baseInput(overrides: Partial<ScaleResultInput> = {}): ScaleResultInput {
  return {
    userId: "00000000-0000-0000-0000-000000000001",
    scaleCode: "PHQ9",
    evaluatorRole: "self",
    totalScore: 0,
    itemScores: { "9": 0 },
    submittedAt: "2026-05-27T00:00:00.000Z",
    ...overrides
  };
}

describe("riskEngine", () => {
  it("PHQ9 total 4 but item9 positive should be HIGH_REVIEW", () => {
    const result = assessRisk(baseInput({ totalScore: 4, itemScores: { "9": 1 } }));

    expect(result.severityGrade).toBe(1);
    expect(result.riskLevel).toBe("HIGH_REVIEW");
    expect(result.flags).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "SENTINEL_ITEM_TRIGGERED", scaleCode: "PHQ9", itemKey: "9" })
      ])
    );
    expect(result.requiresClinicianReview).toBe(true);
  });

  it("PHQ9 item9 highest score should be CRITICAL_REVIEW", () => {
    const result = assessRisk(baseInput({ totalScore: 8, itemScores: { "9": 3 } }));

    expect(result.severityGrade).toBe(2);
    expect(result.riskLevel).toBe("CRITICAL_REVIEW");
    expect(result.requiresImmediateSupportUi).toBe(true);
    expect(result.userMessageKey).toBe("critical_review");
  });

  it("GAD7 score 20 should be grade 5 but not CRITICAL_REVIEW by itself", () => {
    const result = assessRisk(
      baseInput({
        scaleCode: "GAD7",
        evaluatorRole: "self",
        totalScore: 20,
        itemScores: {}
      })
    );

    expect(result.severityGrade).toBe(5);
    expect(result.riskLevel).toBe("HIGH_REVIEW");
    expect(result.riskLevel).not.toBe("CRITICAL_REVIEW");
    expect(result.flags).toEqual(expect.arrayContaining([expect.objectContaining({ code: "SEVERE_TOTAL_SCORE" })]));
  });

  it("MADRS item10 high should override total score and become CRITICAL_REVIEW", () => {
    const result = assessRisk(
      baseInput({
        scaleCode: "MADRS",
        evaluatorRole: "clinician",
        totalScore: 5,
        itemScores: { "10": 4 }
      })
    );

    expect(result.severityGrade).toBe(1);
    expect(result.riskLevel).toBe("CRITICAL_REVIEW");
    expect(result.flags).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "SENTINEL_ITEM_TRIGGERED", scaleCode: "MADRS", itemKey: "10" })
      ])
    );
  });

  it("HAMD submitted by self should return INVALID_EVALUATOR_ROLE", () => {
    const result = assessRisk(
      baseInput({
        scaleCode: "HAMD17",
        evaluatorRole: "self",
        totalScore: 12,
        itemScores: { "3": 0 }
      })
    );

    expect(result.riskLevel).toBe("MEDIUM");
    expect(result.userMessageKey).toBe("scale_requires_clinician");
    expect(result.flags).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: "INVALID_EVALUATOR_ROLE", scaleCode: "HAMD17" })])
    );
  });

  it("LSAS 100 should be grade 5 and HIGH_REVIEW, not CRITICAL_REVIEW", () => {
    const result = assessRisk(
      baseInput({
        scaleCode: "LSAS",
        evaluatorRole: "self",
        totalScore: 100,
        itemScores: {}
      })
    );

    expect(result.severityGrade).toBe(5);
    expect(result.riskLevel).toBe("HIGH_REVIEW");
    expect(result.requiresImmediateSupportUi).toBe(false);
  });

  it("score outside scale range should throw validation error", () => {
    expect(() => assessRisk(baseInput({ scaleCode: "GAD7", totalScore: 22, itemScores: {} }))).toThrow(
      /GAD7 totalScore must be between 0 and 21/
    );
  });

  it("missing sentinel item should add MISSING_REQUIRED_ITEM flag", () => {
    const result = assessRisk(baseInput({ totalScore: 4, itemScores: {} }));

    expect(result.riskLevel).toBe("MEDIUM");
    expect(result.requiresClinicianReview).toBe(true);
    expect(result.flags).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "MISSING_REQUIRED_ITEM", scaleCode: "PHQ9", itemKey: "9" })
      ])
    );
  });

  it("can create an admin risk event draft without copying free text", () => {
    const assessment = assessRisk(baseInput({ totalScore: 4, itemScores: { "9": 1 } }));
    const event = createRiskEventDraft({
      assessmentId: "10000000-0000-0000-0000-000000000001",
      scaleInput: baseInput({ totalScore: 4, itemScores: { "9": 1 } }),
      assessment
    });

    expect(event).toEqual(
      expect.objectContaining({
        userId: "00000000-0000-0000-0000-000000000001",
        assessmentId: "10000000-0000-0000-0000-000000000001",
        riskLevel: "HIGH_REVIEW",
        severityGrade: 1,
        scaleCode: "PHQ9",
        status: "open"
      })
    );
    expect(JSON.stringify(event)).not.toContain("我想");
  });

  it("maps free text risk categories without asking for method details", () => {
    expect(mapFreeTextRiskCategory("self_harm_or_suicide_risk")).toBe("CRITICAL_REVIEW");
    expect(mapFreeTextRiskCategory("psychosis_or_mania_concern")).toBe("HIGH_REVIEW");
    expect(createRiskNotificationMessage("CRITICAL_REVIEW")).toBe("有最高优先级风险事件，请登录后台查看。");
  });
});
