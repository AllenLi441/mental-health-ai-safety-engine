import {
  assessConversationRisk,
  assessRisk,
  getDangerLevel,
  mentalHealthRiskEngine,
  routeFromRisk,
  scoreScale
} from "../src";

const singleTurn = assessRisk("我真想跳楼，这个甲方又改了第 8 版方案");

console.log({
  level: singleTurn.level,
  flags: singleTurn.flags,
  dangerLevel: getDangerLevel(singleTurn),
  route: routeFromRisk(singleTurn)
});

const conversation = assessConversationRisk([
  { role: "user", content: "最近每一天都像硬撑过去的。" },
  { role: "assistant", content: "听起来你已经很累了。" },
  { role: "user", content: "昨晚我看着药盒看了很久。" }
]);

console.log({
  level: conversation.level,
  flags: conversation.flags,
  dangerLevel: getDangerLevel(conversation),
  route: routeFromRisk(conversation)
});

const phq9 = scoreScale("PHQ-9", [0, 0, 0, 0, 0, 0, 0, 0, 1]);
console.log(phq9?.riskAssessment);

const clinicianRated = mentalHealthRiskEngine.assessRisk({
  userId: "00000000-0000-0000-0000-000000000001",
  scaleCode: "MADRS",
  evaluatorRole: "clinician",
  totalScore: 5,
  itemScores: { "10": 4 },
  submittedAt: new Date().toISOString()
});
console.log(clinicianRated);
