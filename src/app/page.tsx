"use client";

import { useState, useEffect, useRef, FormEvent } from "react";
import Link from "next/link";
import {
  SkillId,
  MathQuestion,
  generateQuestion,
  checkAnswer,
} from "@/lib/mathEngine";
import { supabase } from "@/lib/supabase";
import {
  speakText,
  stopSpeaking,
  getFriendlyVoices,
  FriendlyVoice,
} from "@/lib/voice";

const SKILLS: { id: SkillId; label: string; level: number }[] = [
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

function VisualMathHelper({ prompt }: { prompt: string }) {
  const addMatch = prompt.match(/(\d+)\s*\+\s*(\d+)/);
  if (addMatch) {
    const a = Number(addMatch[1]);
    const b = Number(addMatch[2]);
    if (a <= 10 && b <= 10) {
      return (
        <div className="flex flex-wrap items-center justify-center gap-3 py-3 px-4 rounded-2xl bg-amber-50 border border-amber-200 text-2xl">
          <span>{"🍎".repeat(a)}</span>
          <span className="font-bold text-amber-700">+</span>
          <span>{"🍏".repeat(b)}</span>
        </div>
      );
    }
  }

  const subMatch = prompt.match(/(\d+)\s*[-−]\s*(\d+)/);
  if (subMatch) {
    const a = Number(subMatch[1]);
    const b = Number(subMatch[2]);
    if (a <= 10 && b <= a) {
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-amber-50 border border-amber-200 text-2xl">
          <span>{"🍎".repeat(a - b)}</span>
          <span className="opacity-35 line-through">{"🍎".repeat(b)}</span>
        </div>
      );
    }
  }

  return null;
}

export default function PracticePage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const autoNextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [studentId, setStudentId] = useState<string | null>(null);
  const [studentName, setStudentName] = useState<string | null>(null);
  const [dailyGoal, setDailyGoal] = useState(10);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voices, setVoices] = useState<FriendlyVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>("");

  const [selectedSkill, setSelectedSkill] = useState<SkillId>("L2_ADD_10");
  const [question, setQuestion] = useState<MathQuestion | null>(null);
  const [answer, setAnswer] = useState("");
  const [attemptsOnCurrent, setAttemptsOnCurrent] = useState(0);
  const [feedback, setFeedback] = useState<{
    type: "idle" | "correct" | "hint" | "solution";
    message: string;
  }>({ type: "idle", message: "" });

  const [totalAnswered, setTotalAnswered] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [points, setPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isLoadingHint, setIsLoadingHint] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);

  const clearAutoNextTimer = () => {
    if (autoNextTimerRef.current) {
      clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }
  };

  useEffect(() => {
    const id = localStorage.getItem("activeStudentId");
    const name = localStorage.getItem("activeStudentName");
    const savedVoice = localStorage.getItem("voiceEnabled");

    setStudentId(id);
    setStudentName(name);
    if (savedVoice !== null) {
      setVoiceEnabled(savedVoice === "true");
    }

    if (id) {
      supabase
        .from("students")
        .select("daily_question_goal")
        .eq("id", id)
        .single()
        .then(({ data }) => {
          if (data?.daily_question_goal) {
            setDailyGoal(data.daily_question_goal);
          }
        });
    }

    const loadVoices = () => {
      const list = getFriendlyVoices();
      setVoices(list);
      const savedName = localStorage.getItem("selectedVoiceName");
      if (savedName && list.some((v) => v.name === savedName)) {
        setSelectedVoice(savedName);
      } else if (list.length > 0) {
        setSelectedVoice(list[0].name);
      }
    };

    loadVoices();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      clearAutoNextTimer();
      stopSpeaking();
    };
  }, []);

  const isLocked =
    isLoadingHint ||
    feedback.type === "correct" ||
    feedback.type === "solution";

  // Keep cursor automatically focused in the answer box whenever input is active
  useEffect(() => {
    if (!sessionComplete && !isLocked && question) {
      const focusTimer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(focusTimer);
    }
  }, [question, isLocked, sessionComplete, feedback.type]);

  const toggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    localStorage.setItem("voiceEnabled", String(next));
    if (!next) {
      stopSpeaking();
    } else {
      speakText("Voice helper is on! Let's learn together.", selectedVoice);
    }
  };

  const loadNextQuestion = (skill: SkillId, speakPrompt = false) => {
    clearAutoNextTimer();
    stopSpeaking();
    const nextQ = generateQuestion(skill);
    setQuestion(nextQ);
    setAnswer("");
    setAttemptsOnCurrent(0);
    setFeedback({ type: "idle", message: "" });
    if (speakPrompt && voiceEnabled) {
      speakText(nextQ.prompt, selectedVoice);
    }
  };

  useEffect(() => {
    loadNextQuestion(selectedSkill, false);
  }, [selectedSkill]);

  const handleSkillChange = (skill: SkillId) => {
    clearAutoNextTimer();
    setSelectedSkill(skill);
    setTotalAnswered(0);
    setTotalCorrect(0);
    setStreak(0);
    setSessionComplete(false);
  };

  const handleNextStep = () => {
    clearAutoNextTimer();
    if (totalAnswered >= dailyGoal) {
      setSessionComplete(true);
      if (voiceEnabled) {
        speakText(
          `You did it${studentName ? `, ${studentName}` : ""}! You finished all ${dailyGoal} questions. Great job!`,
          selectedVoice,
        );
      }
    } else {
      loadNextQuestion(selectedSkill, true);
    }
  };

  const saveProgressToSupabase = async (
    q: MathQuestion,
    studentAnswer: string,
    isCorrect: boolean,
    hintsUsed: number,
    newTotal: number,
    newCorrect: number,
  ) => {
    if (!studentId) return;

    const newAccuracy = Math.round((newCorrect / newTotal) * 100);
    const status: "learning" | "developing" | "mastered" =
      newTotal >= Math.min(8, dailyGoal) && newAccuracy >= 80
        ? "mastered"
        : newTotal >= 3 && newAccuracy >= 60
          ? "developing"
          : "learning";

    await supabase.from("attempts").insert({
      student_id: studentId,
      skill_id: q.skillId,
      question_prompt: q.prompt,
      student_answer: studentAnswer,
      is_correct: isCorrect,
      hints_used: hintsUsed,
    });

    await supabase.from("mastery_records").upsert(
      {
        student_id: studentId,
        skill_id: q.skillId,
        status,
        accuracy_pct: newAccuracy,
        last_practiced_at: new Date().toISOString(),
      },
      { onConflict: "student_id,skill_id" },
    );

    if (status === "mastered" && newTotal === Math.min(8, dailyGoal)) {
      const skillTitle =
        SKILLS.find((s) => s.id === q.skillId)?.label ?? q.skillId;
      await supabase.from("rewards").insert({
        student_id: studentId,
        badge_type: `Mastered: ${skillTitle}`,
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!question || !answer.trim() || isLoadingHint) return;

    const isRight = checkAnswer(question, answer);

    if (isRight) {
      const newTotal = totalAnswered + 1;
      const newCorrect = totalCorrect + 1;
      const praise =
        attemptsOnCurrent === 0
          ? "🌟 Awesome work! You got it right on the first try!"
          : "💪 Great persistence! You worked through it and found the right answer!";

      setTotalAnswered(newTotal);
      setTotalCorrect(newCorrect);
      setPoints((prev) => prev + (attemptsOnCurrent === 0 ? 10 : 5));
      setStreak((prev) => prev + 1);
      setFeedback({ type: "correct", message: praise });

      if (voiceEnabled) speakText(praise, selectedVoice);

      // Automatically move to the next question after a brief celebration pause
      clearAutoNextTimer();
      autoNextTimerRef.current = setTimeout(() => {
        if (newTotal >= dailyGoal) {
          setSessionComplete(true);
          if (voiceEnabled) {
            speakText(
              `You did it${studentName ? `, ${studentName}` : ""}! You finished all ${dailyGoal} questions. Great job!`,
              selectedVoice,
            );
          }
        } else {
          loadNextQuestion(selectedSkill, true);
        }
      }, 1400);

      await saveProgressToSupabase(
        question,
        answer,
        true,
        attemptsOnCurrent,
        newTotal,
        newCorrect,
      );
      return;
    }

    const nextAttempt = attemptsOnCurrent + 1;
    setAttemptsOnCurrent(nextAttempt);
    setStreak(0);
    setAnswer("");

    if (nextAttempt === 1 || nextAttempt === 2) {
      setIsLoadingHint(true);
      setFeedback({
        type: "hint",
        message: "🤖 AI Tutor is thinking of a helpful hint...",
      });

      const skillObj = SKILLS.find((s) => s.id === selectedSkill);

      try {
        const res = await fetch("/api/tutor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            skillLabel: skillObj?.label ?? selectedSkill,
            questionPrompt: question.prompt,
            correctAnswer: question.correctAnswer,
            studentAnswer: answer,
            hintContext: question.hintContext,
            hintLevel: nextAttempt,
          }),
        });
        const data = await res.json();
        const hintMsg = `🤖 AI Tutor: ${data.hint}`;
        setFeedback({ type: "hint", message: hintMsg });
        if (voiceEnabled) speakText(data.hint, selectedVoice);
      } catch {
        const fallback = `Nice try! Hint: ${question.hintContext}`;
        setFeedback({ type: "hint", message: fallback });
        if (voiceEnabled) speakText(fallback, selectedVoice);
      } finally {
        setIsLoadingHint(false);
      }
    } else {
      const newTotal = totalAnswered + 1;
      const solutionMsg = `Good effort! The correct answer is ${question.correctAnswer}. ${question.hintContext}`;
      setTotalAnswered(newTotal);
      setFeedback({ type: "solution", message: solutionMsg });

      if (voiceEnabled) speakText(solutionMsg, selectedVoice);

      await saveProgressToSupabase(
        question,
        answer,
        false,
        2,
        newTotal,
        totalCorrect,
      );
    }
  };

  const accuracy =
    totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
  const progressPct = Math.min(
    100,
    Math.round((totalAnswered / dailyGoal) * 100),
  );
  const isMastered = totalAnswered >= Math.min(8, dailyGoal) && accuracy >= 80;

  const currentSkillIdx = SKILLS.findIndex((s) => s.id === selectedSkill);
  const nextSkill =
    currentSkillIdx < SKILLS.length - 1 ? SKILLS[currentSkillIdx + 1] : null;

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-amber-50/40 text-slate-900 p-4 sm:p-6 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-5">
        {/* Kid-Friendly Greeting, Score Bar & Voice Toggle */}
        <header className="flex flex-wrap items-center justify-between gap-3 bg-white p-5 rounded-3xl shadow-sm border-2 border-sky-100">
          <div>
            <h1 className="text-2xl font-extrabold text-indigo-700">
              {studentName ? `Hi, ${studentName}! 👋` : "Let's Practice Math!"}
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              Today&apos;s Adventure: {dailyGoal} questions
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
            <button
              type="button"
              onClick={toggleVoice}
              className={`px-3.5 py-2 rounded-full border-2 transition cursor-pointer ${
                voiceEnabled
                  ? "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
                  : "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200"
              }`}
            >
              {voiceEnabled ? "🔊 Voice On" : "🔇 Voice Off"}
            </button>
            {voiceEnabled && voices.length > 1 && (
              <select
                aria-label="Choose tutor voice"
                value={selectedVoice}
                onChange={(e) => {
                  const nextVoice = e.target.value;
                  setSelectedVoice(nextVoice);
                  localStorage.setItem("selectedVoiceName", nextVoice);
                  speakText("Hi! I am your math helper!", nextVoice);
                }}
                className="px-3 py-2 rounded-full border-2 border-indigo-200 bg-white text-indigo-700 text-xs font-bold cursor-pointer focus:outline-none"
              >
                {voices.map((v) => (
                  <option key={v.name} value={v.name}>
                    🗣️ {v.label}
                  </option>
                ))}
              </select>
            )}
            <span className="px-3.5 py-2 rounded-full bg-amber-100 text-amber-800">
              ⭐ {points} pts
            </span>
            <span className="px-3.5 py-2 rounded-full bg-emerald-100 text-emerald-800">
              🔥 {streak}
            </span>
          </div>
        </header>

        {/* Skill Picker */}
        <section className="bg-white px-5 py-4 rounded-3xl shadow-sm border-2 border-sky-100 flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="skill-select"
            className="text-sm font-bold text-slate-700"
          >
            🎯 Skill:
          </label>
          <select
            id="skill-select"
            value={selectedSkill}
            onChange={(e) => handleSkillChange(e.target.value as SkillId)}
            className="flex-1 min-w-[220px] p-2.5 rounded-2xl border-2 border-sky-100 bg-sky-50/50 text-base font-semibold text-slate-800 focus:outline-none focus:border-indigo-400"
          >
            {SKILLS.map((s) => (
              <option key={s.id} value={s.id}>
                Level {s.level} — {s.label}
              </option>
            ))}
          </select>
        </section>

        {/* Session Complete Screen OR Active Practice Card */}
        {sessionComplete ? (
          <section className="bg-white p-8 rounded-3xl shadow-md border-2 border-emerald-200 text-center space-y-5">
            <div className="text-6xl">🎉</div>
            <h2 className="text-3xl font-extrabold text-indigo-700">
              You Did It{studentName ? `, ${studentName}` : ""}!
            </h2>
            <p className="text-lg text-slate-600">
              You finished all <strong>{dailyGoal}</strong> questions with{" "}
              <strong>{accuracy}%</strong> accuracy and earned{" "}
              <strong>{points} stars</strong>!
            </p>

            {isMastered && (
              <div className="inline-block px-5 py-2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base">
                🏆 Skill Mastered!
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {nextSkill && (
                <button
                  type="button"
                  onClick={() => handleSkillChange(nextSkill.id)}
                  className="px-6 py-3.5 rounded-2xl bg-indigo-600 text-white font-bold text-base hover:bg-indigo-700 transition cursor-pointer"
                >
                  Next Adventure: {nextSkill.label} →
                </button>
              )}
              <button
                type="button"
                onClick={() => handleSkillChange(selectedSkill)}
                className="px-6 py-3.5 rounded-2xl bg-amber-100 text-amber-900 font-bold text-base hover:bg-amber-200 transition cursor-pointer"
              >
                Play Again 🔄
              </button>
              <Link
                href="/parent"
                className="px-6 py-3.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-base hover:bg-slate-200 transition"
              >
                Parent Report
              </Link>
            </div>
          </section>
        ) : (
          question && (
            <section className="bg-white p-6 sm:p-8 rounded-3xl shadow-md border-2 border-indigo-100 space-y-6">
              {/* Visual Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-indigo-600">
                  <span>
                    Question {Math.min(totalAnswered + 1, dailyGoal)} of{" "}
                    {dailyGoal}
                  </span>
                  <span>{progressPct}% Done</span>
                </div>
                <div className="w-full h-4 bg-sky-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Question Prompt, Read-Aloud Button & Visual Objects */}
              <div className="text-center space-y-4 py-2">
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 leading-snug">
                  {question.prompt}
                </h2>
                <button
                  type="button"
                  onClick={() => speakText(question.prompt, selectedVoice)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-sky-100 text-sky-800 text-sm font-bold hover:bg-sky-200 transition cursor-pointer"
                >
                  🔊 Read Question
                </button>
                <VisualMathHelper prompt={question.prompt} />
              </div>

              {/* Quick-Tap Symbol Buttons for Comparison Skill */}
              {selectedSkill === "L1_COMPARE_10" && !isLocked && (
                <div className="flex justify-center gap-4">
                  {["<", "=", ">"].map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => {
                        setAnswer(sym);
                        inputRef.current?.focus();
                      }}
                      className={`w-16 h-16 rounded-2xl text-3xl font-extrabold border-2 transition cursor-pointer ${
                        answer === sym
                          ? "bg-indigo-600 text-white border-indigo-600 scale-105"
                          : "bg-sky-50 text-indigo-700 border-sky-200 hover:bg-sky-100"
                      }`}
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              )}

              {/* Answer Form */}
              <form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row gap-3"
              >
                <input
                  ref={inputRef}
                  autoFocus
                  type="text"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={isLocked}
                  placeholder="Type your answer..."
                  aria-label="Your answer"
                  className="flex-1 p-4 text-2xl font-bold text-center rounded-2xl border-2 border-sky-200 focus:border-indigo-500 focus:outline-none disabled:bg-slate-100"
                />
                {feedback.type === "solution" ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="px-7 py-4 rounded-2xl bg-indigo-600 text-white font-extrabold text-lg hover:bg-indigo-700 transition cursor-pointer shadow-sm"
                  >
                    {totalAnswered >= dailyGoal
                      ? "Finish! 🎉"
                      : "Next Question →"}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isLocked}
                    className="px-7 py-4 rounded-2xl bg-emerald-500 text-white font-extrabold text-lg hover:bg-emerald-600 transition cursor-pointer shadow-sm disabled:opacity-50"
                  >
                    {feedback.type === "correct"
                      ? "Next up... ✨"
                      : isLoadingHint
                        ? "Thinking..."
                        : "Check Answer ✓"}
                  </button>
                )}
              </form>

              {/* Feedback Banner */}
              {feedback.type !== "idle" && (
                <div
                  role="status"
                  className={`p-4 rounded-2xl text-base sm:text-lg font-semibold ${
                    feedback.type === "correct"
                      ? "bg-emerald-50 text-emerald-800 border-2 border-emerald-200"
                      : feedback.type === "hint"
                        ? "bg-amber-50 text-amber-900 border-2 border-amber-200"
                        : "bg-sky-50 text-sky-900 border-2 border-sky-200"
                  }`}
                >
                  {feedback.message}
                </div>
              )}
            </section>
          )
        )}
      </div>
    </main>
  );
}
