import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const {
      skillLabel,
      questionPrompt,
      correctAnswer,
      studentAnswer,
      hintContext,
      hintLevel,
    } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;

    // Fallback if no API key is configured yet
    if (!apiKey) {
      return NextResponse.json({
        hint: `Nice try! Hint: ${hintContext}`,
      });
    }

    const systemPrompt = `You are a patient, encouraging math tutor for children.
Never shame the child or make them feel embarrassed about mistakes.
NEVER reveal the final answer (${correctAnswer}).
Keep your response short (2–3 simple sentences max).
${
  hintLevel === 1
    ? "Give a gentle first hint using a concrete real-world example or simple counting strategy."
    : "The child is still stuck. Break the problem into one tiny, concrete first step they can try right now."
}`;

    const userPrompt = `Skill: ${skillLabel}
Question: ${questionPrompt}
Child's answer: ${studentAnswer}
Helpful teaching tip: ${hintContext}

Give a warm, short hint without stating the final answer.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
            },
          ],
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 150,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const hint =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      `Nice try! Hint: ${hintContext}`;

    return NextResponse.json({ hint });
  } catch (error) {
    console.error("AI Tutor error:", error);
    return NextResponse.json({
      hint: "Good effort! Try breaking the numbers into smaller pieces and counting step by step.",
    });
  }
}