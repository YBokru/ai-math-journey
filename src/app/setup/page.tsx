"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function SetupPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [parentEmail, setParentEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [ageRange, setAgeRange] = useState("7-9");
  const [dailyGoal, setDailyGoal] = useState(10);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      setUserId(user.id);
      setParentEmail(user.email ?? "");
      setLoading(false);
    };

    checkAuth();
  }, [router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!userId || !nickname.trim()) return;

    setSaving(true);
    setErrorMsg("");

    try {
      // 1. Find or create the parent row linked to this auth user
      let parentId: string;
      const { data: existingParent } = await supabase
        .from("parents")
        .select("id")
        .eq("auth_user_id", userId)
        .maybeSingle();

      if (existingParent) {
        parentId = existingParent.id;
      } else {
        const { data: newParent, error: parentErr } = await supabase
          .from("parents")
          .insert({
            auth_user_id: userId,
            email: parentEmail,
          })
          .select("id")
          .single();

        if (parentErr || !newParent) {
          throw parentErr ?? new Error("Could not create parent profile.");
        }
        parentId = newParent.id;
      }

      // 2. Create the child profile
      const { data: student, error: studentErr } = await supabase
        .from("students")
        .insert({
          parent_id: parentId,
          nickname: nickname.trim(),
          age_range: ageRange,
          daily_question_goal: dailyGoal,
        })
        .select("id, nickname")
        .single();

      if (studentErr || !student) {
        throw studentErr ?? new Error("Could not create student profile.");
      }

      // 3. Save active student locally and start the check-in
      localStorage.setItem("activeStudentId", student.id);
      localStorage.setItem("activeStudentName", student.nickname);

      router.push("/diagnostic");
    } catch (err: unknown) {
      console.error("Setup error:", err);
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Could not save profile.";
      setErrorMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-sky-50/50 flex items-center justify-center p-6">
        <p className="text-slate-600 font-medium">Checking account...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-50 to-white p-6 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white p-8 rounded-3xl shadow-md border-2 border-sky-100 space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-indigo-700">
            Child Profile Setup
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Signed in as <strong>{parentEmail}</strong>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              Child&apos;s First Name or Nickname
            </label>
            <input
              type="text"
              required
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g., Maya"
              className="w-full p-3 rounded-xl border-2 border-sky-100 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              Age Range
            </label>
            <select
              value={ageRange}
              onChange={(e) => setAgeRange(e.target.value)}
              className="w-full p-3 rounded-xl border-2 border-sky-100 bg-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="4-6">Ages 4–6 (Early Learner)</option>
              <option value="7-9">Ages 7–9 (Elementary)</option>
              <option value="10-12">
                Ages 10–12 (Upper Elementary / Middle)
              </option>
              <option value="13+">Ages 13+ (Middle / High School)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              Daily Practice Goal
            </label>
            <select
              value={dailyGoal}
              onChange={(e) => setDailyGoal(Number(e.target.value))}
              className="w-full p-3 rounded-xl border-2 border-sky-100 bg-white focus:border-indigo-500 focus:outline-none"
            >
              <option value={5}>5 questions / day (Light)</option>
              <option value={10}>10 questions / day (Standard)</option>
              <option value={15}>15 questions / day (Extended)</option>
              <option value={20}>20 questions / day (Challenge)</option>
            </select>
          </div>

          {errorMsg && (
            <p className="text-sm font-semibold text-red-600 bg-red-50 p-3 rounded-xl border border-red-200">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-xl bg-indigo-600 text-white font-extrabold hover:bg-indigo-700 transition cursor-pointer disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save & Start Math Check-In →"}
          </button>
        </form>
      </div>
    </main>
  );
}
