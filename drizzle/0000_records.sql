CREATE TABLE records (
  id TEXT PRIMARY KEY,
  section TEXT NOT NULL,
  title TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  link TEXT NOT NULL DEFAULT '',
  due_on TEXT,
  repeats TEXT NOT NULL DEFAULT 'never',
  -- The day of the month a repeating date was set for, so the 31st comes back after a short month.
  anchor_day INTEGER,
  updated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX records_section ON records (section, title);
