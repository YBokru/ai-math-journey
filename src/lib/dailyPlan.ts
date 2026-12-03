import { SkillId, MathQuestion, generateQuestion } from "@/lib/mathEngine";

export interface SkillMeta {
  id: SkillId;
  label: string;
  level: number;
}

export const CURRICULUM_SKILLS: SkillMeta[] = [
  { id: "L1_COUNT_10", label: "Counting objects (1–10)", level: 1 },
  { id: "L1_COMPARE_10", label: "Comparing numbers (>, <, =)", level: 1 },
  { id: "L1_ZERO", label: "Understanding zero", level: 1 },
  { id: "L2_ADD_10", label: "Addition within 10", level: 2 },
  { id: "L2_SUB_10", label: "Subtraction within 10", level: 2 },
  { id: "L2_PLACE_VAL", label: "Place value (tens & ones)", level: 2 },
  { id: "L2_ADD_20", label: "Addition within 20", level: 2 },
  { id: "L2_SUB_20", label: "Subtraction within 20", level: 2 },
  { id: "L3_REP_ADD", label: "Repeated addition", level: 3 },
  { id: "L3_MULT_5", label: "Multiplication (1s, 2s, 5s)", level: 3 },
];

export interface MasteryRow {
  skill_id: string;
  status: "learning" | "developing" | "mastered";
  accuracy_pct: number;
  last_practiced_at: string | null;
}

export type PlanTag = "Review" | "Focus" | "Challenge";

export interface DailyPlanItem {
  skillId: SkillId;
  skillLabel: string;
  tag: PlanTag;
  question: MathQuestion;
}

export interface DailyPlanResult {
  focusSkill: SkillMeta;
  reviewCount: number;
  focusCount: number;
  challengeCount: number;
  items: DailyPlanItem[];
}

export function buildSmartDailyPlan(
  masteryRows: MasteryRow[],
  dailyGoal: number
): DailyPlanResult {
  const goal = Math.max(1, dailyGoal);
  const masteryMap = new Map<string, MasteryRow>();
  for (const row of masteryRows) {
    masteryMap.set(row.skill_id, row);
  }

  // 1. Target Focus Skill: first skill in curriculum not yet mastered
  const focusIndex = CURRICULUM_SKILLS.findIndex(
    (s) => masteryMap.get(s.id)?.status !== "mastered"
  );
  const safeFocusIndex =
    focusIndex === -1 ? CURRICULUM_SKILLS.length - 1 : focusIndex;
  const focusSkill = CURRICULUM_SKILLS[safeFocusIndex];

  // 2. Spaced Review Skills: previously mastered skills sorted by oldest practiced first
  const masteredBeforeFocus = CURRICULUM_SKILLS.slice(0, safeFocusIndex)
    .filter((s) => masteryMap.get(s.id)?.status === "mastered")
    .sort((a, b) => {
      const timeA = masteryMap.get(a.id)?.last_practiced_at
        ? new Date(masteryMap.get(a.id)!.last_practiced_at!).getTime()
        : 0;
      const timeB = masteryMap.get(b.id)?.last_practiced_at
        ? new Date(masteryMap.get(b.id)!.last_practiced_at!).getTime()
        : 0;
      return timeA - timeB;
    });

  // 3. Challenge Skill: next skill up (included when goal >= 5 and a next skill exists)
  const challengeSkill =
    safeFocusIndex < CURRICULUM_SKILLS.length - 1
      ? CURRICULUM_SKILLS[safeFocusIndex + 1]
      : null;

  const reviewCount =
    masteredBeforeFocus.length > 0
      ? Math.min(Math.max(1, Math.round(goal * 0.25)), Math.max(1, goal - 2))
      : 0;

  const challengeCount = challengeSkill && goal >= 5 ? 1 : 0;
  const focusCount = Math.max(1, goal - reviewCount - challengeCount);

  const items: DailyPlanItem[] = [];

  // Warm-up: Spaced Review questions
  for (let i = 0; i < reviewCount; i++) {
    const skill = masteredBeforeFocus[i % masteredBeforeFocus.length];
    items.push({
      skillId: skill.id,
      skillLabel: skill.label,
      tag: "Review",
      question: generateQuestion(skill.id),
    });
  }

  // Core: Current Focus skill questions
  for (let i = 0; i < focusCount; i++) {
    items.push({
      skillId: focusSkill.id,
      skillLabel: focusSkill.label,
      tag: "Focus",
      question: generateQuestion(focusSkill.id),
    });
  }

  // Finale: Optional Challenge question
  if (challengeCount === 1 && challengeSkill) {
    items.push({
      skillId: challengeSkill.id,
      skillLabel: challengeSkill.label,
      tag: "Challenge",
      question: generateQuestion(challengeSkill.id),
    });
  }

  return {
    focusSkill,
    reviewCount,
    focusCount,
    challengeCount,
    items,
  };
}