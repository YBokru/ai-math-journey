"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import {
  SkillId,
  MathQuestion,
  generateQuestion,
  checkAnswer,
} from "@/lib/mathEngine";

const ORDERED_SKILLS: { id: SkillId; label: string; level: number }[] = [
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

const MAX_QUESTIONS = 8;

export default function DiagnosticPage() {
  // Start near the middle (Addition within 10)
  const [skillIndex, setSkillIndex] = useState(3);
  const [question, setQuestion] = useState<MathQuestion | null>(null);
  const [answer, setAnswer] = useState("");
  const [questionCount, setQuestionCount] = useState(0);

  // Track performance per skill to avoid penalizing a single careless slip
  const [skillResults, setSkillResults] = useState<
    Record<string, { correct: number; total: number }>
  >({});
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    if (!isFinished) {
      setQuestion(generateQuestion(ORDERED_SKILLS[skillIndex].id));
      setAnswer("");
    }
  }, [skillIndex, questionCount, isFinished]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!question || !answer.trim()) return;

    const currentSkill = ORDERED_SKILLS[skillIndex];
    const isRight = checkAnswer(question, answer);

    const prev = skillResults[currentSkill.id] || { correct: 0, total: 0 };
    const updatedSkill = {
      correct: prev.correct + (isRight ? 1 : 0),
      total: prev.total + 1,
    };

    const nextResults = {
      ...skillResults,
      [currentSkill.id]: updatedSkill,
    };
    setSkillResults(nextResults);

    const nextCount = questionCount + 1;
    setQuestionCount(nextCount);

    if (nextCount >= MAX_QUESTIONS) {
      setIsFinished(true);
      return;
    }

    // Adaptive branching logic:
    // - If right, step up 1 or 2 skills
    // - If wrong on first try at this skill, ask 1 more at the same skill to confirm
    // - If wrong twice (or struggling), step down to find the prerequisite gap
    if (isRight) {
      const nextIdx = Math.min(ORDERED_SKILLS.length - 1, skillIndex + 2);
      setSkillIndex(nextIdx);
    } else if (updatedSkill.total === 1) {
      // Stay on same skill for one confirmation question
      setSkillIndex(skillIndex);
    } else {
      const prevIdx = Math.max(0, skillIndex - 2);
      setSkillIndex(prevIdx);
    }
  };

  // Compute recommended starting skill (earliest skill not mastered, or next after highest mastered)
  const getPlacement = () => {
    const mastered: typeof ORDERED_SKILLS = [];
    const needsPractice: typeof ORDERED_SKILLS = [];

    for (const skill of ORDERED_SKILLS) {
      const res = skillResults[skill.id];
      if (!res) continue;
      if (res.correct / res.total >= 0.5 && res.correct >= 1) {
        mastered.push(skill);
      } else {
        needsPractice.push(skill);
      }
    }

    // Earliest skill where the child struggled
    if (needsPractice.length > 0) {
      return {
        mastered,
        needsPractice,
        recommended: needsPractice[0],
      };
    }

    // If they got everything right, place them right after their highest tested skill
    const highestMasteredIdx =
      mastered.length > 0
        ? ORDERED_SKILLS.findIndex(
            (s) => s.id === mastered[mastered.length - 1].id,
          )
        : 0;

    const nextSkill =
      ORDERED_SKILLS[
        Math.min(ORDERED_SKILLS.length - 1, highestMasteredIdx + 1)
      ];

    return {
      mastered,
      needsPractice,
      recommended: nextSkill,
    };
  };

  if (isFinished) {
    const { mastered, needsPractice, recommended } = getPlacement();

    return (
      <main className="min-h-screen bg-slate-50 text-slate-900 p-6 flex flex-col items-center">
        <div className="w-full max-w-2xl bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
          <div className="text-center space-y-2">
            <span className="text-4xl">🌟</span>
            <h1 className="text-2xl font-bold text-indigo-700">
              Your Learning Path is Ready!
            </h1>
            <p className="text-slate-600">
              Great job completing the check-in. This isn&apos;t a school
              grade—it just helps us pick the best starting spot for you.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-indigo-50 border border-indigo-200 space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Recommended Starting Goal
            </p>
            <p className="text-xl font-bold text-indigo-900">
              Level {recommended.level} — {recommended.label}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
              <h2 className="font-bold text-emerald-900 text-sm">
                Strengths Shown
              </h2>
              {mastered.length > 0 ? (
                <ul className="text-sm text-emerald-800 list-disc list-inside space-y-1">
                  {mastered.map((s) => (
                    <li key={s.id}>{s.label}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-emerald-800">
                  Ready to build strong foundations from the beginning!
                </p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
              <h2 className="font-bold text-amber-900 text-sm">
                Next Focus Areas
              </h2>
              {needsPractice.length > 0 ? (
                <ul className="text-sm text-amber-900 list-disc list-inside space-y-1">
                  {needsPractice.map((s) => (
                    <li key={s.id}>{s.label}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-amber-900">
                  You&apos;re ready for new challenges ahead!
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-center pt-2">
            <Link
              href="/"
              className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition"
            >
              Start Practicing →
            </Link>
            <button
              type="button"
              onClick={() => {
                setSkillIndex(3);
                setQuestionCount(0);
                setSkillResults({});
                setIsFinished(false);
              }}
              className="px-6 py-3 rounded-xl bg-slate-200 text-slate-800 font-semibold hover:bg-slate-300 transition cursor-pointer"
            >
              Retake Check-In
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-6">
        <header className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-indigo-700">
              Quick Math Check-In
            </h1>
            <p className="text-sm text-slate-600">
              No pressure—just try your best so we find your starting level.
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-indigo-100 text-indigo-800 font-semibold text-sm">
            {questionCount + 1} / {MAX_QUESTIONS}
          </span>
        </header>

        {/* Progress Bar */}
        <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-indigo-600 h-full transition-all duration-300"
            style={{ width: `${((questionCount + 1) / MAX_QUESTIONS) * 100}%` }}
          />
        </div>

        {question && (
          <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
            <div className="text-center space-y-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Testing: {ORDERED_SKILLS[skillIndex].label}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">
                {question.prompt}
              </h2>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer..."
                aria-label="Your answer"
                autoFocus
                className="flex-1 p-4 text-xl text-center rounded-xl border-2 border-slate-300 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                className="px-6 py-4 rounded-xl bg-indigo-600 text-white font-bold text-lg hover:bg-indigo-700 transition cursor-pointer"
              >
                Submit →
              </button>
            </form>
          </section>
        )}
      </div>
    </main>
  );
}
