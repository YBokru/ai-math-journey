"use client";

export interface FriendlyVoice {
  name: string;
  label: string;
}

// Put your 3 favorite voices from your Mac here (case-insensitive)
const MY_TOP_3_VOICES = [
  "samantha",
  "karen",
  "moira",
];

// Fallback warm voices for Windows, Chromebooks, and Android devices
const FALLBACK_VOICE_KEYWORDS = [
  "google us english",
  "aria",
  "jenny",
  "tessa",
  "natural",
  "enhanced",
  "siri",
];

function cleanTextForSpeech(text: string): string {
  return text
    .replace(/AI Tutor:/gi, "")
    .replace(/\+/g, " plus ")
    .replace(/[−-]/g, " minus ")
    .replace(/[×*]/g, " times ")
    .replace(/÷/g, " divided by ")
    .replace(/=/g, " equals ")
    .replace(/</g, " less than ")
    .replace(/>/g, " greater than ")
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function scoreVoice(voice: SpeechSynthesisVoice): number {
  const lower = voice.name.toLowerCase();
  let score = 0;

  if (voice.lang.toLowerCase().startsWith("en-us")) score += 20;
  else if (voice.lang.toLowerCase().startsWith("en")) score += 10;

  // Strongly prioritize your 3 chosen voices
  MY_TOP_3_VOICES.forEach((keyword, idx) => {
    if (lower.includes(keyword)) {
      score += 200 - idx * 10;
    }
  });

  // Fallback ranking for other devices
  FALLBACK_VOICE_KEYWORDS.forEach((keyword, idx) => {
    if (lower.includes(keyword)) {
      score += 50 - idx * 3;
    }
  });

  // Filter out robotic novelty voices
  if (
    /zarvox|trinoids|bells|boing|bubbles|cellos|bad news|good news|whisper|albert|bahh/i.test(
      lower
    )
  ) {
    score -= 100;
  }

  return score;
}

export function getFriendlyVoices(): FriendlyVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return [];
  }

  const englishVoices = window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith("en"))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));

  const seen = new Set<string>();
  const top: FriendlyVoice[] = [];

  for (const v of englishVoices) {
    if (seen.has(v.name)) continue;
    seen.add(v.name);
    top.push({
      name: v.name,
      label: v.name
        .replace(/Microsoft |Google |Apple /gi, "")
        .replace(/\s*\(.*?\)\s*/g, "")
        .trim(),
    });
    if (top.length >= 3) break;
  }

  return top;
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(text: string, preferredVoiceName?: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(cleaned);
  utterance.lang = "en-US";
  utterance.rate = 0.94;
  utterance.pitch = 1.06;

  const voices = window.speechSynthesis.getVoices();
  let chosen =
    (preferredVoiceName &&
      voices.find((v) => v.name === preferredVoiceName)) ||
    null;

  if (!chosen) {
    const ranked = voices
      .filter((v) => v.lang.toLowerCase().startsWith("en"))
      .sort((a, b) => scoreVoice(b) - scoreVoice(a));
    chosen = ranked[0] ?? null;
  }

  if (chosen) {
    utterance.voice = chosen;
  }

  window.speechSynthesis.speak(utterance);
}