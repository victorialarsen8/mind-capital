export const SCHEMA = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  timezone TEXT NOT NULL DEFAULT 'Asia/Dubai',
  delivery_time TEXT NOT NULL DEFAULT '08:00',
  onboarding_complete INTEGER NOT NULL DEFAULT 0,
  profile_json TEXT NOT NULL DEFAULT '{}',
  theme TEXT NOT NULL DEFAULT 'system',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS login_attempts (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS thinkers (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  epithet TEXT NOT NULL DEFAULT '',
  era TEXT NOT NULL DEFAULT '',
  region TEXT NOT NULL DEFAULT '',
  domains TEXT NOT NULL DEFAULT '[]',
  bio TEXT NOT NULL,
  background TEXT NOT NULL,
  principles TEXT NOT NULL,
  achievements TEXT NOT NULL,
  failures TEXT NOT NULL,
  contributions TEXT NOT NULL,
  quotations TEXT NOT NULL,
  books TEXT NOT NULL,
  criticism TEXT NOT NULL,
  modern_lessons TEXT NOT NULL,
  sources TEXT NOT NULL,
  search_text TEXT NOT NULL DEFAULT '',
  plain_words TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS thoughts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  theme TEXT NOT NULL,
  subtopic TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'intermediate',
  quote_type TEXT NOT NULL,
  text TEXT NOT NULL,
  attribution TEXT NOT NULL DEFAULT '',
  source_detail TEXT NOT NULL DEFAULT '',
  certainty TEXT NOT NULL,
  perspective TEXT NOT NULL,
  question TEXT NOT NULL,
  angles TEXT NOT NULL DEFAULT '[]',
  go_deeper TEXT NOT NULL,
  thinker_slug TEXT NOT NULL DEFAULT '',
  related_models TEXT NOT NULL DEFAULT '[]',
  verification_status TEXT NOT NULL,
  origin TEXT NOT NULL DEFAULT 'curated',
  search_text TEXT NOT NULL DEFAULT '',
  plain_words TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS assignments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  local_date TEXT NOT NULL,
  thought_id TEXT NOT NULL,
  angle_id TEXT NOT NULL DEFAULT 'default',
  created_at TEXT NOT NULL,
  UNIQUE(user_id, local_date)
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  local_date TEXT NOT NULL DEFAULT '',
  thought_id TEXT NOT NULL DEFAULT '',
  question_response TEXT NOT NULL DEFAULT '',
  observations TEXT NOT NULL DEFAULT '',
  applications TEXT NOT NULL DEFAULT '',
  action_points TEXT NOT NULL DEFAULT '',
  tags TEXT NOT NULL DEFAULT '[]',
  guided_json TEXT NOT NULL DEFAULT '{}',
  voice_note TEXT,
  voice_mime TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE VIRTUAL TABLE IF NOT EXISTS journal_fts USING fts5(
  body,
  entry_id UNINDEXED,
  user_id UNINDEXED
);

CREATE TABLE IF NOT EXISTS collections (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL,
  content_id TEXT NOT NULL,
  collection_id TEXT,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  UNIQUE(user_id, content_type, content_id)
);

CREATE TABLE IF NOT EXISTS follows (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  thinker_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, thinker_id)
);

CREATE TABLE IF NOT EXISTS models (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  meaning TEXT NOT NULL,
  why_it_matters TEXT NOT NULL,
  when_to_use TEXT NOT NULL,
  when_misleading TEXT NOT NULL,
  business_example TEXT NOT NULL,
  personal_example TEXT NOT NULL,
  exercise_prompt TEXT NOT NULL,
  exercise_steps TEXT NOT NULL,
  sources TEXT NOT NULL,
  related_slugs TEXT NOT NULL DEFAULT '[]',
  search_text TEXT NOT NULL DEFAULT '',
  plain_words TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS model_responses (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  model_id TEXT NOT NULL,
  response TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, model_id)
);

CREATE TABLE IF NOT EXISTS books (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  authors TEXT NOT NULL,
  year TEXT NOT NULL,
  publisher TEXT NOT NULL,
  publisher_url TEXT NOT NULL,
  domains TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  summary TEXT NOT NULL,
  principles TEXT NOT NULL,
  applications TEXT NOT NULL,
  critiques TEXT NOT NULL,
  related_thinkers TEXT NOT NULL,
  related_models TEXT NOT NULL,
  sources TEXT NOT NULL,
  search_text TEXT NOT NULL DEFAULT '',
  plain_words TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS reading_lists (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reading_list_items (
  list_id TEXT NOT NULL REFERENCES reading_lists(id) ON DELETE CASCADE,
  book_id TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (list_id, book_id)
);

CREATE TABLE IF NOT EXISTS reading_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  book_id TEXT NOT NULL,
  status TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, book_id)
);

CREATE TABLE IF NOT EXISTS contrasts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  side_a_title TEXT NOT NULL,
  side_a_body TEXT NOT NULL,
  side_a_merits TEXT NOT NULL,
  side_a_limits TEXT NOT NULL,
  side_b_title TEXT NOT NULL,
  side_b_body TEXT NOT NULL,
  side_b_merits TEXT NOT NULL,
  side_b_limits TEXT NOT NULL,
  thinkers_a TEXT NOT NULL,
  thinkers_b TEXT NOT NULL,
  prompt TEXT NOT NULL,
  sources TEXT NOT NULL,
  plain_words TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS contrast_conclusions (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  contrast_id TEXT NOT NULL,
  conclusion TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, contrast_id)
);

CREATE TABLE IF NOT EXISTS challenges (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  cadence TEXT NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  prompt TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  options_json TEXT NOT NULL DEFAULT '[]',
  themes TEXT NOT NULL DEFAULT '[]',
  plain_words TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS challenge_responses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_id TEXT NOT NULL,
  local_date TEXT NOT NULL,
  choice_id TEXT NOT NULL DEFAULT '',
  reflection TEXT NOT NULL DEFAULT '',
  revealed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  period TEXT NOT NULL,
  period_key TEXT NOT NULL,
  content_json TEXT NOT NULL,
  include_journal INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(user_id, period, period_key)
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  href TEXT NOT NULL,
  dedupe_key TEXT NOT NULL,
  delivery_json TEXT NOT NULL DEFAULT '{}',
  read_at TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(user_id, dedupe_key)
);

CREATE TABLE IF NOT EXISTS expo_push_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  platform TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS backgrounds (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  mime TEXT NOT NULL,
  data TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS avatars (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  mime TEXT NOT NULL,
  data TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS mentor_threads (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  thought_id TEXT NOT NULL DEFAULT '',
  mode TEXT NOT NULL,
  retain_context INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS mentor_messages (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL REFERENCES mentor_threads(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS discussion_posts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  thought_id TEXT NOT NULL,
  local_date TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS discussion_reports (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES discussion_posts(id) ON DELETE CASCADE,
  reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(post_id, reporter_id)
);

CREATE TABLE IF NOT EXISTS discussion_blocks (
  blocker_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (blocker_id, blocked_id)
);

CREATE TABLE IF NOT EXISTS app_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_thoughts (
  local_date TEXT PRIMARY KEY,
  thought_id TEXT NOT NULL,
  angle_id TEXT NOT NULL DEFAULT 'default',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sign_ins (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS activity_days (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  local_date TEXT NOT NULL,
  PRIMARY KEY (user_id, local_date)
);

CREATE INDEX IF NOT EXISTS idx_sign_ins_user ON sign_ins(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_activity_days_date ON activity_days(local_date);

CREATE INDEX IF NOT EXISTS idx_discussion_thought ON discussion_posts(thought_id, created_at);
CREATE INDEX IF NOT EXISTS idx_discussion_day ON discussion_posts(thought_id, local_date);
CREATE INDEX IF NOT EXISTS idx_assignments_user_date ON assignments(user_id, local_date);
CREATE INDEX IF NOT EXISTS idx_journal_user ON journal_entries(user_id, updated_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_thoughts_theme ON thoughts(theme);
CREATE INDEX IF NOT EXISTS idx_login_email ON login_attempts(email, created_at);
`;
