-- 1. Parents
CREATE TABLE parents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Students (privacy-first: nickname + age range only)
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID REFERENCES parents(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL,
  age_range TEXT NOT NULL,
  daily_question_goal INT DEFAULT 10,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Skills & Prerequisites
CREATE TABLE skills (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  prerequisite_id TEXT REFERENCES skills(id),
  level INT NOT NULL
);

-- 4. Practice Attempts
CREATE TABLE attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  skill_id TEXT REFERENCES skills(id),
  question_prompt TEXT NOT NULL,
  student_answer TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  hints_used INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Mastery Tracking
CREATE TABLE mastery_records (
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  skill_id TEXT REFERENCES skills(id),
  status TEXT CHECK (status IN ('learning', 'developing', 'mastered')) DEFAULT 'learning',
  accuracy_pct NUMERIC(5,2) DEFAULT 0,
  last_practiced_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (student_id, skill_id)
);

-- 6. Rewards & Badges
CREATE TABLE rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  badge_type TEXT NOT NULL,
  earned_at TIMESTAMPTZ DEFAULT now()
);

-- Seed the 10 Starter Skills
INSERT INTO skills (id, title, prerequisite_id, level) VALUES
  ('L1_COUNT_10', 'Counting objects 1–10', NULL, 1),
  ('L1_COMPARE_10', 'More than, less than, equal (1–10)', 'L1_COUNT_10', 1),
  ('L1_ZERO', 'Understanding zero', 'L1_COUNT_10', 1),
  ('L2_ADD_10', 'Addition within 10', 'L1_ZERO', 2),
  ('L2_SUB_10', 'Subtraction within 10', 'L2_ADD_10', 2),
  ('L2_PLACE_VAL', 'Place value (tens and ones)', 'L1_COMPARE_10', 2),
  ('L2_ADD_20', 'Addition within 20', 'L2_ADD_10', 2),
  ('L2_SUB_20', 'Subtraction within 20', 'L2_SUB_10', 2),
  ('L3_REP_ADD', 'Repeated addition (intro to multiplication)', 'L2_ADD_20', 3),
  ('L3_MULT_5', 'Multiplication facts (1s, 2s, 5s)', 'L3_REP_ADD', 3);