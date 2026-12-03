"use client";

import { useState } from "react";
import { MiniLesson } from "@/lib/lessons";
import { speakText, stopSpeaking } from "@/lib/voice";

interface MiniLessonCardProps {
  lesson: MiniLesson;
  voiceEnabled: boolean;
  selectedVoice: string;
  onStartPractice: () => void;
}

export default function MiniLessonCard({
  lesson,
  voiceEnabled,
  selectedVoice,
  onStartPractice,
}: MiniLessonCardProps) {
  const [revealedSteps, setRevealedSteps] = useState(1);

  const handleReadLesson = () => {
    const fullText = `${lesson.title}. ${lesson.introduce} Example: ${lesson.exampleProblem}. ${lesson.steps.join(" ")} Tip: ${lesson.tip}`;
    speakText(fullText, selectedVoice);
  };

  const handleNextStep = () => {
    const next = Math.min(lesson.steps.length, revealedSteps + 1);
    setRevealedSteps(next);
    if (voiceEnabled && lesson.steps[next - 1]) {
      speakText(lesson.steps[next - 1], selectedVoice);
    }
  };

  const handleBegin = () => {
    stopSpeaking();
    onStartPractice();
  };

  const allStepsShown = revealedSteps >= lesson.steps.length;

  return (
    <section className="bg-white p-6 sm:p-8 rounded-3xl shadow-md border-2 border-indigo-200 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-extrabold uppercase tracking-wider mb-1">
            📖 Quick Mini-Lesson
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
            {lesson.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleReadLesson}
          className="px-4 py-2 rounded-full bg-sky-100 text-sky-800 text-sm font-bold hover:bg-sky-200 transition cursor-pointer"
        >
          🔊 Read Lesson
        </button>
      </div>

      {/* Step 1: Introduce */}
      <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-1">
        <p className="text-xs font-extrabold uppercase tracking-wider text-sky-700">
          1. Big Idea
        </p>
        <p className="text-base sm:text-lg font-medium text-slate-800">
          {lesson.introduce}
        </p>
      </div>

      {/* Step 2: Demonstrate (Worked Example) */}
      <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
            2. Worked Example
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-800">
            {lesson.exampleProblem}
          </p>
        </div>

        {lesson.visual && (
          <div className="p-3 rounded-xl bg-white border border-amber-200 text-center text-xl sm:text-2xl font-bold text-slate-800">
            {lesson.visual}
          </div>
        )}

        <ol className="space-y-2.5">
          {lesson.steps.slice(0, revealedSteps).map((step, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 bg-white p-3 rounded-xl border border-amber-100"
            >
              <span className="w-7 h-7 shrink-0 rounded-full bg-indigo-600 text-white text-sm font-extrabold flex items-center justify-center">
                {idx + 1}
              </span>
              <span className="text-base font-semibold text-slate-800 pt-0.5">
                {step}
              </span>
            </li>
          ))}
        </ol>

        {!allStepsShown && (
          <button
            type="button"
            onClick={handleNextStep}
            className="w-full py-3 rounded-xl bg-amber-200 text-amber-950 font-extrabold text-base hover:bg-amber-300 transition cursor-pointer"
          >
            Show Step {revealedSteps + 1} of {lesson.steps.length} →
          </button>
        )}
      </div>

      {/* Helpful Tip */}
      {allStepsShown && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-semibold text-sm sm:text-base">
          💡 <strong>Remember:</strong> {lesson.tip}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={handleBegin}
          className="flex-1 py-4 px-6 rounded-2xl bg-emerald-500 text-white font-extrabold text-lg hover:bg-emerald-600 transition cursor-pointer shadow-sm"
        >
          I&apos;m Ready to Practice! 🚀
        </button>
      </div>
    </section>
  );
}
