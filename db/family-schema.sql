-- 가족 장부 D1 oiyo-family (id efbfb1a3-a9b3-4127-8eff-4fa3136b7186), 2026-12-26 만듦.
-- 사람 정보 칸 없음: 별명(member)만. result = waiting | won | lost. kind = contest | survey | app | other.
CREATE TABLE IF NOT EXISTS entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'contest',
  title TEXT NOT NULL,
  url TEXT,
  deadline TEXT,
  announce TEXT,
  minutes INTEGER,
  result TEXT NOT NULL DEFAULT 'waiting',
  prize_won INTEGER,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS entries_member ON entries(member);
CREATE INDEX IF NOT EXISTS entries_url ON entries(url);
