-- Read-only check for migration 0007 (owner runs it before and after).
-- The transaction is READ ONLY and ends in ROLLBACK: it cannot change data.
--
-- The row is found by an MD5 of its full text (question, options,
-- correct_index, explanation, difficulty), computed by Postgres 17 on the
-- seed text (old) and on 0007's text (new).
--   Before 0007: 1 row, state = old, with an id; no backup table.
--   After 0007:  1 row, state = new, the same id; backup table present.
--   An empty id/state means the row is in neither state: stop and look.
BEGIN READ ONLY;

SELECT h.src, q.id, q.section_slug, left(q.question, 60) AS question,
       CASE md5(concat_ws('|', q.question, q.options::text, q.correct_index, q.explanation, q.difficulty))
            WHEN h.old_md5 THEN 'old' WHEN h.new_md5 THEN 'new' END AS state
  FROM (VALUES
    ('csfs:34', 'c2b438ba17162b0aa110dc5eadca7854', '93a14fff92ad1d5e925a317a94f85445')
       ) AS h(src, old_md5, new_md5)
  LEFT JOIN public.quiz_questions q
    ON q.academy_slug = 'cloud' AND q.technology_slug = 'cloud-fundamentals'
   AND md5(concat_ws('|', q.question, q.options::text, q.correct_index, q.explanation, q.difficulty)) IN (h.old_md5, h.new_md5);

SELECT CASE WHEN to_regclass('synfra_migrations.quiz_0007_backup') IS NULL
            THEN 'no backup table (0007 not applied)'
            ELSE 'backup table present' END AS backup;

ROLLBACK;
