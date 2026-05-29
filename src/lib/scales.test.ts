import { describe, expect, it } from "vitest";
import { scoreScale, suggestScale } from "./scales";

describe("suggestScale", () => {
  it("chooses the strongest matching scale instead of the first one", () => {
    expect(suggestScale("我晚上很困，但每天都拖到凌晨才睡，脑子停不下来。")).toBe("ISI");
  });

  it("suggests anxiety screening for worry-heavy language", () => {
    expect(suggestScale("我最近一直担心，焦虑，心慌，感觉停不下来。")).toBe("GAD-7");
  });

  it("suggests PHQ-9 instead of auto-labeling depression from low-mood language", () => {
    expect(suggestScale("我最近很低落，提不起劲，什么都没有兴趣，觉得自己没价值。")).toBe("PHQ-9");
  });

  it("supports English depression language for PHQ-9 invitations", () => {
    expect(suggestScale("I feel depressed, hopeless, tired, and have no interest in anything.")).toBe("PHQ-9");
  });

  it("scores PHQ-9 with fixed severity bands and item-9 alert", () => {
    const result = scoreScale("PHQ-9", [2, 2, 1, 2, 1, 2, 1, 1, 1]);

    expect(result?.total).toBe(13);
    expect(result?.severity).toBe("中度抑郁倾向");
    expect(result?.alerts?.[0]).toContain("第 9 题");
    expect(result?.riskAssessment?.severityGrade).toBe(3);
    expect(result?.riskAssessment?.riskLevel).toBe("HIGH_REVIEW");
    expect(result?.riskAssessment?.flags).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: "SENTINEL_ITEM_TRIGGERED", itemKey: "9" })])
    );
  });

  it("treats the highest PHQ-9 item-9 answer as immediate support UI", () => {
    const result = scoreScale("PHQ-9", [0, 0, 0, 0, 0, 0, 0, 0, 3]);

    expect(result?.alerts?.[0]).toContain("第 9 题");
    expect(result?.riskAssessment?.riskLevel).toBe("CRITICAL_REVIEW");
    expect(result?.riskAssessment?.requiresImmediateSupportUi).toBe(true);
  });

  it("scores high GAD-7 as severe symptoms without making it critical risk", () => {
    const result = scoreScale("GAD-7", [3, 3, 3, 3, 3, 3, 2]);

    expect(result?.total).toBe(20);
    expect(result?.riskAssessment?.severityGrade).toBe(5);
    expect(result?.riskAssessment?.riskLevel).toBe("HIGH_REVIEW");
    expect(result?.riskAssessment?.requiresImmediateSupportUi).toBe(false);
  });
});
