"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

interface StudentProfile {
  id: string;
  nickname: string;
  age_range: string;
  daily_question_goal: number;
}

interface MasteryRow {
  skill_id: string;
  status: "learning" | "developing" | "mastered";
  accuracy_pct: number;
  skills: { title: string; level: number } | null;
}

interface RewardRow {
  id: string;
  badge_type: string;
  earned_at: string;
}

export default function ParentDashboardPage() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [mastery, setMastery] = useState<MasteryRow[]>([]);
  const [rewards, setRewards] = useState<RewardRow[]>([]);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [loading, setLoading] = useState(true);

  // Parent goal editor state
  const [goalInput, setGoalInput] = useState(10);
  const [savingGoal, setSavingGoal] = useState(false);
  const [goalSaved, setGoalSaved] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      const studentId = localStorage.getItem("activeStudentId");
      if (!studentId) {
        setLoading(false);
        return;
      }

      const [studentRes, masteryRes, rewardsRes, attemptsRes] =
        await Promise.all([
          supabase
            .from("students")
            .select("id, nickname, age_range, daily_question_goal")
            .eq("id", studentId)
            .single(),
          supabase
            .from("mastery_records")
            .select("skill_id, status, accuracy_pct, skills(title, level)")
            .eq("student_id", studentId),
          supabase
            .from("rewards")
            .select("id, badge_type, earned_at")
            .eq("student_id", studentId)
            .order("earned_at", { ascending: false }),
          supabase
            .from("attempts")
            .select("id", { count: "exact", head: true })
            .eq("student_id", studentId),
        ]);

      if (studentRes.data) {
        setStudent(studentRes.data);
        setGoalInput(studentRes.data.daily_question_goal);
      }
      if (masteryRes.data)
        setMastery(masteryRes.data as unknown as MasteryRow[]);
      if (rewardsRes.data) setRewards(rewardsRes.data);
      if (attemptsRes.count !== null) setTotalAttempts(attemptsRes.count);

      setLoading(false);
    };

    loadDashboard();
  }, []);

  const handleSaveGoal = async () => {
    if (!student) return;
    setSavingGoal(true);
    setGoalSaved(false);

    const { error } = await supabase
      .from("students")
      .update({ daily_question_goal: goalInput })
      .eq("id", student.id);

    setSavingGoal(false);

    if (!error) {
      setStudent({ ...student, daily_question_goal: goalInput });
      setGoalSaved(true);
      setTimeout(() => setGoalSaved(false), 2500);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <p className="text-slate-600 font-medium">Loading parent report...</p>
      </main>
    );
  }

  if (!student) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 max-w-md text-center space-y-4">
          <h1 className="text-xl font-bold text-indigo-700">
            No Active Student
          </h1>
          <p className="text-sm text-slate-600">
            Complete parent &amp; child setup first to view your family
            dashboard.
          </p>
          <Link
            href="/setup"
            className="inline-block px-6 py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700"
          >
            Go to Setup →
          </Link>
        </div>
      </main>
    );
  }

  const masteredSkills = mastery.filter((m) => m.status === "mastered");
  const focusSkills = mastery.filter((m) => m.status !== "mastered");

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6 flex flex-col items-center">
      <div className="w-full max-w-3xl space-y-6">
        {/* Header */}
        <header className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-indigo-700">
              Parent Dashboard — {student.nickname}
            </h1>
            <p className="text-sm text-slate-600">
              Age Range: {student.age_range} · Daily Goal:{" "}
              {student.daily_question_goal} questions/day
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
            >
              Practice
            </Link>
            <Link
              href="/diagnostic"
              className="px-4 py-2 rounded-xl bg-slate-200 text-slate-800 text-sm font-semibold hover:bg-slate-300"
            >
              Check-In
            </Link>
          </div>
        </header>

        {/* Plain-English Parent Summary */}
        <section className="bg-indigo-50 p-5 rounded-2xl border border-indigo-200 space-y-1">
          <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-700">
            Progress Snapshot
          </h2>
          <p className="text-sm text-slate-800">
            {totalAttempts === 0 ? (
              <>
                {student.nickname} hasn&apos;t completed any practice questions
                yet. Head to the Practice page to begin!
              </>
            ) : (
              <>
                {student.nickname} has practiced{" "}
                <strong>{totalAttempts}</strong> questions and mastered{" "}
                <strong>{masteredSkills.length}</strong>{" "}
                {masteredSkills.length === 1 ? "skill" : "skills"}.{" "}
                {focusSkills.length > 0 ? (
                  <>
                    Current focus {focusSkills.length === 1 ? "area" : "areas"}:{" "}
                    <strong>
                      {focusSkills
                        .map((s) => s.skills?.title ?? s.skill_id)
                        .join(", ")}
                    </strong>
                    .
                  </>
                ) : (
                  "Great momentum—ready to try the next skill level!"
                )}
              </>
            )}
          </p>
        </section>

        {/* Summary Stats */}
        <section className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Questions Practiced
            </p>
            <p className="text-3xl font-bold text-slate-800 mt-1">
              {totalAttempts}
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Skills Mastered
            </p>
            <p className="text-3xl font-bold text-emerald-600 mt-1">
              {masteredSkills.length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Badges Earned
            </p>
            <p className="text-3xl font-bold text-amber-600 mt-1">
              {rewards.length}
            </p>
          </div>
        </section>

        {/* Parent Schedule / Workload Control */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Daily Practice Goal
            </h2>
            <p className="text-sm text-slate-600">
              Adjust how many questions {student.nickname} completes per
              session.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={goalInput}
              onChange={(e) => setGoalInput(Number(e.target.value))}
              className="p-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-semibold"
            >
              <option value={5}>5 questions / day</option>
              <option value={10}>10 questions / day</option>
              <option value={15}>15 questions / day</option>
              <option value={20}>20 questions / day</option>
            </select>
            <button
              type="button"
              onClick={handleSaveGoal}
              disabled={savingGoal}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition cursor-pointer disabled:opacity-50"
            >
              {savingGoal ? "Saving..." : "Update Goal"}
            </button>
            {goalSaved && (
              <span className="text-sm font-semibold text-emerald-600">
                ✓ Saved
              </span>
            )}
          </div>
        </section>

        {/* Skill Progress */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <h2 className="text-lg font-bold text-slate-800">Skill Progress</h2>
          {mastery.length === 0 ? (
            <p className="text-sm text-slate-600">
              No practice sessions recorded yet. Once {student.nickname} answers
              questions on the Practice page, their skill mastery will appear
              here.
            </p>
          ) : (
            <div className="space-y-3">
              {mastery.map((m) => (
                <div
                  key={m.skill_id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      {m.skills?.title ?? m.skill_id}
                    </p>
                    <p className="text-xs text-slate-500">
                      Accuracy: {Math.round(Number(m.accuracy_pct))}%
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                      m.status === "mastered"
                        ? "bg-emerald-100 text-emerald-800"
                        : m.status === "developing"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Earned Badges */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-3">
          <h2 className="text-lg font-bold text-slate-800">
            Milestones &amp; Badges
          </h2>
          {rewards.length === 0 ? (
            <p className="text-sm text-slate-600">
              Badges will appear here as {student.nickname} masters skills!
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {rewards.map((r) => (
                <span
                  key={r.id}
                  className="px-3 py-1.5 rounded-full bg-indigo-100 text-indigo-800 text-sm font-semibold"
                >
                  🏆 {r.badge_type}
                </span>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
