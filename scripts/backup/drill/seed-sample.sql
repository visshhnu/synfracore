-- SynfraCore E1 restore drill — FAKE sample rows for the stand-in
-- "production" database. Never production data: made-up users on the
-- reserved .test domain, made-up ids. Loaded by drill-source.sh after the
-- repo's own schema files.

INSERT INTO users (id, email, full_name) VALUES
  ('user_drill_owner', 'owner@drill.test', 'Drill Owner'),
  ('user_drill_learner1', 'learner1@drill.test', 'Learner One'),
  ('user_drill_learner2', 'learner2@drill.test', 'Learner Two')
ON CONFLICT DO NOTHING;

INSERT INTO lesson_progress (user_id, academy_slug, technology_slug, section_slug, status, completed_at) VALUES
  ('user_drill_owner', 'devops', 'docker', 'overview', 'completed', now() - interval '3 days'),
  ('user_drill_owner', 'devops', 'docker', 'fundamentals', 'completed', now() - interval '2 days'),
  ('user_drill_owner', 'devops', 'kubernetes', 'overview', 'in_progress', NULL),
  ('user_drill_owner', 'roadmaps', 'cybersecurity', '01-foundations', 'completed', now() - interval '1 day'),
  ('user_drill_learner1', 'devops', 'git', 'overview', 'completed', now() - interval '5 days'),
  ('user_drill_learner2', 'cloud', 'aws', 'overview', 'in_progress', NULL)
ON CONFLICT DO NOTHING;

INSERT INTO recent_activity (user_id, activity_type, academy_slug, technology_slug, section_slug) VALUES
  ('user_drill_owner', 'lesson_completed', 'devops', 'docker', 'fundamentals'),
  ('user_drill_owner', 'lesson_started', 'devops', 'kubernetes', 'overview'),
  ('user_drill_learner1', 'lesson_completed', 'devops', 'git', 'overview');

INSERT INTO practice_results (user_id, kind, item_id, score, total, detail, client_ref) VALUES
  ('user_drill_owner', 'practice-set', 'cybersecurity-mock-exam', 45, 60, '{"level1":13,"level2":24,"level3":8,"minutes":71}', 'mock:cybersecurity-mock-exam:1765700000000'),
  ('user_drill_owner', 'emr', 'emr-case-01', 8, 10, '{"codes":8}', 'emr:drill:1'),
  ('user_drill_learner2', 'daily', '2026-12-14', 4, 5, NULL, 'daily:drill:1');

INSERT INTO bookmarks (user_id, academy_slug, technology_slug, section_slug, title) VALUES
  ('user_drill_owner', 'devops', 'docker', 'fundamentals', 'Docker Fundamentals'),
  ('user_drill_learner1', 'devops', 'git', 'overview', 'Git Overview');

INSERT INTO quiz_attempts (user_id, academy_slug, technology_slug, section_slug, score, total) VALUES
  ('user_drill_owner', 'devops', 'docker', 'overview', 4, 5),
  ('user_drill_learner1', 'devops', 'git', 'overview', 3, 5);
