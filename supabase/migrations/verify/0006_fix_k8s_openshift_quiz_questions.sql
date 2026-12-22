-- Read-only check for migration 0006 (owner runs it before and after).
-- The transaction is READ ONLY and ends in ROLLBACK: it cannot change data.
--
-- Each of the 6 rows is found by an MD5 of its full text (question,
-- options, correct_index, explanation, difficulty), computed by Postgres
-- 17 on the seed text (old) and on 0006's text (new).
--   Before 0006: 6 rows, state = old, each with an id.
--   After 0006:  6 rows, state = new, the same 6 ids; backup table present.
--   A row with an empty id/state is in neither state: stop and look.
BEGIN READ ONLY;

SELECT h.src, h.technology_slug, q.id, q.section_slug, left(q.question, 60) AS question,
       CASE md5(concat_ws('|', q.question, q.options::text, q.correct_index, q.explanation, q.difficulty))
            WHEN h.old_md5 THEN 'old' WHEN h.new_md5 THEN 'new' END AS state
  FROM (VALUES
    ('ops:47', 'openshift', '6a08d861c41ab250e68e547758f1a5c5', 'c215f90e5350ad4b7043bdb10d87c142'),
    ('ops:48', 'openshift', '5226e6c09006da40d6f98d77df2a08bb', '20ea34d6df3218360298173b3ac22ccd'),
    ('ops:68', 'openshift', 'c47dcd999a4f3e5ccd6ec551e08ae8db', '6592ae39f8606ae6760c7f0a35613d5e'),
    ('ops:76', 'openshift', '59e341a6a0259bf4085cf48602f5616c', '6e014193248b975609ba1dfc81f5a5f6'),
    ('dk:43', 'kubernetes', 'ee704e404d494801d2c470e518a300c6', 'e72a1e6d6aedc90f536df7fdfe345387'),
    ('tah:83', 'helm', 'e1450b06b22c1c30bf0da9c16a92a7d4', '8ac0fedb9d39edda7ffe618712a1ca9c')
       ) AS h(src, technology_slug, old_md5, new_md5)
  LEFT JOIN public.quiz_questions q
    ON q.academy_slug = 'devops' AND q.technology_slug = h.technology_slug
   AND md5(concat_ws('|', q.question, q.options::text, q.correct_index, q.explanation, q.difficulty)) IN (h.old_md5, h.new_md5)
 ORDER BY h.src;

SELECT CASE WHEN to_regclass('synfra_migrations.quiz_0006_backup') IS NULL
            THEN 'no backup table (0006 not applied)'
            ELSE 'backup table present' END AS backup;

ROLLBACK;
