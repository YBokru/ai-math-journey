export type SkillId =
  | "L1_COUNT_10"
  | "L1_COMPARE_10"
  | "L1_ZERO"
  | "L2_ADD_10"
  | "L2_SUB_10"
  | "L2_PLACE_VAL"
  | "L2_ADD_20"
  | "L2_SUB_20"
  | "L3_REP_ADD"
  | "L3_MULT_5";

export interface MathQuestion {
  skillId: SkillId;
  prompt: string;
  correctAnswer: string;
  hintContext: string; // Passed to the AI tutor if the child misses the question
}

const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export function generateQuestion(skillId: SkillId): MathQuestion {
  switch (skillId) {
    case "L1_COUNT_10": {
      const count = randInt(1, 10);
      const apples = "🍎 ".repeat(count).trim();
      return {
        skillId,
        prompt: `How many apples are here?  ${apples}`,
        correctAnswer: String(count),
        hintContext: `Counting ${count} objects one by one.`,
      };
    }

    case "L1_COMPARE_10": {
      const a = randInt(1, 10);
      const b = randInt(1, 10);
      const answer = a > b ? ">" : a < b ? "<" : "=";
      return {
        skillId,
        prompt: `Compare the numbers using >, <, or = :  ${a} ___ ${b}`,
        correctAnswer: answer,
        hintContext: `Comparing ${a} and ${b} on a number line.`,
      };
    }

    case "L1_ZERO": {
      const a = randInt(1, 9);
      const isSub = Math.random() > 0.5;
      return isSub
        ? {
            skillId,
            prompt: `You have ${a} blocks and give away ${a} blocks. How many are left? (${a} - ${a})`,
            correctAnswer: "0",
            hintContext: `Taking away everything leaves zero.`,
          }
        : {
            skillId,
            prompt: `What is ${a} + 0?`,
            correctAnswer: String(a),
            hintContext: `Adding zero does not change the number.`,
          };
    }

    case "L2_ADD_10": {
      const a = randInt(1, 9);
      const b = randInt(1, 10 - a);
      return {
        skillId,
        prompt: `What is ${a} + ${b}?`,
        correctAnswer: String(a + b),
        hintContext: `Start at ${a} and count up ${b} more.`,
      };
    }

    case "L2_SUB_10": {
      const a = randInt(2, 10);
      const b = randInt(1, a);
      return {
        skillId,
        prompt: `What is ${a} - ${b}?`,
        correctAnswer: String(a - b),
        hintContext: `Start at ${a} and count backwards ${b} steps.`,
      };
    }

    case "L2_PLACE_VAL": {
      const tens = randInt(1, 9);
      const ones = randInt(0, 9);
      const num = tens * 10 + ones;
      const askTens = Math.random() > 0.5;
      return {
        skillId,
        prompt: `In the number ${num}, what digit is in the ${askTens ? "tens" : "ones"} place?`,
        correctAnswer: String(askTens ? tens : ones),
        hintContext: `${num} is made of ${tens} tens and ${ones} ones.`,
      };
    }

    case "L2_ADD_20": {
      const a = randInt(5, 14);
      const b = randInt(11 - a > 1 ? 11 - a : 1, 20 - a);
      return {
        skillId,
        prompt: `What is ${a} + ${b}?`,
        correctAnswer: String(a + b),
        hintContext: `Try making a 10 first, then adding the rest.`,
      };
    }

    case "L2_SUB_20": {
      const a = randInt(11, 20);
      const b = randInt(2, a - 1);
      return {
        skillId,
        prompt: `What is ${a} - ${b}?`,
        correctAnswer: String(a - b),
        hintContext: `Count back from ${a} to 10, then subtract the remaining amount.`,
      };
    }

    case "L3_REP_ADD": {
      const groupSize = randInt(2, 5);
      const groups = randInt(2, 5);
      const expression = Array(groups).fill(groupSize).join(" + ");
      return {
        skillId,
        prompt: `What is ${expression}?`,
        correctAnswer: String(groupSize * groups),
        hintContext: `Skip-count by ${groupSize}, ${groups} times.`,
      };
    }

    case "L3_MULT_5": {
      const bases = [1, 2, 5];
      const a = bases[randInt(0, bases.length - 1)];
      const b = randInt(1, 10);
      return {
        skillId,
        prompt: `What is ${a} × ${b}?`,
        correctAnswer: String(a * b),
        hintContext: `Think of ${b} groups of ${a} (or skip-count by ${a}).`,
      };
    }
  }
}

export function checkAnswer(question: MathQuestion, studentAnswer: string): boolean {
  return studentAnswer.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase();
}