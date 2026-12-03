import { SkillId } from "@/lib/mathEngine";

export interface MiniLesson {
  skillId: SkillId;
  title: string;
  introduce: string;
  exampleProblem: string;
  visual?: string;
  steps: string[];
  tip: string;
}

export const MINI_LESSONS: Record<SkillId, MiniLesson> = {
  L1_COUNT_10: {
    skillId: "L1_COUNT_10",
    title: "Counting Objects (1–10)",
    introduce:
      "Counting helps us find out how many things we have. We point to each object once and say the next number.",
    exampleProblem: "How many stars are there?",
    visual: "⭐ ⭐ ⭐ ⭐",
    steps: [
      "Point to the first star and say 1.",
      "Keep pointing one by one: 2, 3, 4.",
      "The last number you say is the total: 4 stars!",
    ],
    tip: "Go slow and count each object only once.",
  },
  L1_COMPARE_10: {
    skillId: "L1_COMPARE_10",
    title: "Comparing Numbers (>, <, =)",
    introduce:
      "Comparing tells us which number is bigger, smaller, or the same.",
    exampleProblem: "Compare 7 and 4",
    visual: "7  >  4   (The wide mouth eats the bigger number!)",
    steps: [
      "Look at both numbers: 7 and 4.",
      "7 has more than 4, so 7 is greater.",
      "Point the open side toward the bigger number: 7 > 4.",
    ],
    tip: "Use > for greater than, < for less than, and = when both are equal.",
  },
  L1_ZERO: {
    skillId: "L1_ZERO",
    title: "Understanding Zero",
    introduce:
      "Zero (0) means none or nothing. Adding or taking away zero does not change a number.",
    exampleProblem: "What is 5 + 0?",
    visual: "🍎🍎🍎🍎🍎  +  (nothing)  =  5",
    steps: [
      "Start with 5 apples.",
      "Add 0 more apples (that means none).",
      "You still have 5 apples! So 5 + 0 = 5.",
    ],
    tip: "Any number plus 0 stays the exact same number.",
  },
  L2_ADD_10: {
    skillId: "L2_ADD_10",
    title: "Addition Within 10",
    introduce:
      "Addition means putting two groups together to find the total.",
    exampleProblem: "What is 2 + 3?",
    visual: "🍎🍎  +  🍏🍏🍏  =  5",
    steps: [
      "Start with 2 red apples.",
      "Add 3 green apples.",
      "Count them all together: 1, 2, 3, 4, 5. So 2 + 3 = 5!",
    ],
    tip: "You can start at the bigger number and count up!",
  },
  L2_SUB_10: {
    skillId: "L2_SUB_10",
    title: "Subtraction Within 10",
    introduce:
      "Subtraction means starting with a group and taking some away to see how many are left.",
    exampleProblem: "What is 6 − 2?",
    visual: "🍎🍎🍎🍎  (take away 2)",
    steps: [
      "Start with 6 apples.",
      "Take 2 apples away.",
      "Count what is left: 1, 2, 3, 4. So 6 − 2 = 4!",
    ],
    tip: "Counting backward from the starting number makes subtraction fast.",
  },
  L2_PLACE_VAL: {
    skillId: "L2_PLACE_VAL",
    title: "Place Value (Tens & Ones)",
    introduce:
      "Two-digit numbers are made of tens on the left and ones on the right.",
    exampleProblem: "What are the tens and ones in 34?",
    visual: "34  =  3 tens (30)  +  4 ones (4)",
    steps: [
      "Look at the left digit (3): that means 3 tens, or 30.",
      "Look at the right digit (4): that means 4 ones.",
      "Put them together: 30 + 4 = 34!",
    ],
    tip: "Left digit = tens. Right digit = ones.",
  },
  L2_ADD_20: {
    skillId: "L2_ADD_20",
    title: "Addition Within 20",
    introduce:
      "When adding bigger numbers, making a 10 first makes the math much easier!",
    exampleProblem: "What is 8 + 5?",
    visual: "8 + 2 = 10   →   10 + 3 = 13",
    steps: [
      "Start at 8. How many more to make 10? Just 2!",
      "Split 5 into 2 and 3.",
      "Add 8 + 2 = 10, then add the leftover 3: 10 + 3 = 13!",
    ],
    tip: "Make a 10 first, then add the rest.",
  },
  L2_SUB_20: {
    skillId: "L2_SUB_20",
    title: "Subtraction Within 20",
    introduce:
      "To subtract from a teen number, you can hop down to 10 first, then subtract the rest.",
    exampleProblem: "What is 14 − 6?",
    visual: "14 − 4 = 10   →   10 − 2 = 8",
    steps: [
      "Start at 14 and take away 4 to land cleanly on 10.",
      "We needed to take away 6 total, so we have 2 more to subtract.",
      "10 − 2 = 8. So 14 − 6 = 8!",
    ],
    tip: "Jumping back to 10 makes subtracting teen numbers much easier.",
  },
  L3_REP_ADD: {
    skillId: "L3_REP_ADD",
    title: "Repeated Addition",
    introduce:
      "Repeated addition means adding the exact same number over and over. It is the bridge to multiplication!",
    exampleProblem: "What is 3 + 3 + 3?",
    visual: "⭐⭐⭐  +  ⭐⭐⭐  +  ⭐⭐⭐  =  9",
    steps: [
      "Count how many equal groups of 3 we have: 3 groups.",
      "Skip-count by 3s: 3, 6, 9.",
      "So 3 + 3 + 3 = 9!",
    ],
    tip: "Skip-counting helps you add equal groups quickly.",
  },
  L3_MULT_5: {
    skillId: "L3_MULT_5",
    title: "Multiplication (1s, 2s, 5s)",
    introduce:
      "Multiplication is a fast way to add equal groups. The × sign means 'groups of'.",
    exampleProblem: "What is 4 × 5?",
    visual: "5  +  5  +  5  +  5  =  20",
    steps: [
      "4 × 5 means 4 groups of 5.",
      "Skip-count by 5s four times: 5, 10, 15, 20.",
      "So 4 × 5 = 20!",
    ],
    tip: "Think of × as 'groups of' and skip-count!",
  },
};