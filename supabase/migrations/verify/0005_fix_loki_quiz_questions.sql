-- Read-only check for migration 0005 (owner runs it before and after).
-- The transaction is READ ONLY and ends in ROLLBACK: it cannot change data.
--
-- Each of the 6 rows is found by an MD5 of its full text (question,
-- options, correct_index, explanation, difficulty), computed by Postgres
-- 17 on the seed text (old) and on 0005's text (new).
--   Before 0005: 6 rows, state = old, each with an id.
--   After 0005:  6 rows, state = new, the same 6 ids; backup_rows = 6.
--   A row with an empty id/state is in neither state: stop and look.
BEGIN READ ONLY;

SELECT h.src_line, q.id, q.section_slug, left(q.question, 60) AS question,
       CASE md5(concat_ws('|', q.question, q.options::text, q.correct_index, q.explanation, q.difficulty))
            WHEN h.old_md5 THEN 'old' WHEN h.new_md5 THEN 'new' END AS state
  FROM (VALUES
    (35, '21f246764a802a1d03595bbaf62124e1', '821fc162c97dad061130b76f2aa13508'),
    (37, 'a80fd47215798dc3d2a34144fff00e7f', '1339c8c0318c255b00271443765ef9bc'),
    (39, '700f127e17bb52f02169e170a091caf5', '73c7930442b33f0a4206d690627a2d1b'),
    (42, '2c68a49629d21476b3f06da26b9a17d6', '14702bb1e8136ea6bf39644b5ff66a88'),
    (47, '710966137d2ea9dff09111e84a574bc1', 'd8054b5feb6a8ecc06d9244621067b62'),
    (48, '83a3b42f91cba75c450137ce6f3830ff', 'fe8f21d504b600b9d7770189124188e8')
       ) AS h(src_line, old_md5, new_md5)
  LEFT JOIN public.quiz_questions q
    ON q.academy_slug = 'devops' AND q.technology_slug = 'loki'
   AND md5(concat_ws('|', q.question, q.options::text, q.correct_index, q.explanation, q.difficulty)) IN (h.old_md5, h.new_md5)
 ORDER BY h.src_line;

SELECT CASE WHEN to_regclass('synfra_migrations.quiz_0005_backup') IS NULL
            THEN 'no backup table (0005 not applied)'
            ELSE 'backup table present' END AS backup;

ROLLBACK;
