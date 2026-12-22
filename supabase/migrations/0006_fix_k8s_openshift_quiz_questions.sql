-- =====================================================================
-- Migration 0006 — correct 6 Kubernetes/OpenShift/Helm quiz questions
-- status: applied 2026-12-23
-- =====================================================================
-- (The line above is read by scripts/db/scratch-lib.sh.)
--
-- APPLIED on production 2026-12-23 by the owner (from main c05af02), with
-- psql -f (docs/OPERATIONAL-GUIDE.md §4). verify/0006 before: 6 rows,
-- state old, no backup table. Output: COMMIT, NOTICE "0006: 6 rows backed
-- up and updated". verify/0006 after: the same 6 ids, state new, backup
-- table present. Schema dump after: supabase/schema/prod-schema-2026-12-23.sql;
-- check:db-drift PASS (719/719 objects, 0 differences). Never edit this
-- file.
--
-- Data-only migration (no schema change in public). Rollback:
-- supabase/migrations/rollback/0006_fix_k8s_openshift_quiz_questions.sql.
-- Test: bash scripts/db/test-migrations.sh 0006 (scratch Postgres 17, with
-- scripts/db/migration-checks/0006.{pre,post,rollback-check}.sql).
-- Owner check before and after: verify/0006_fix_k8s_openshift_quiz_questions.sql.
--
-- Why: six devops rows in public.quiz_questions, flagged "report only" by
-- the LESSON4 scan (docs/OPERATIONAL-GUIDE.md §9), still teach what the
-- lessons no longer say. Sources checked 2026-12-23:
--   openshift-python-shell.sql line 47 — Routes vs Ingress as "the single
--     biggest difference": OCP also creates a Route for every Ingress
--     object (openshift-docs enterprise-4.22, "Create a route through an
--     Ingress object"; the Ingress Operator deploys HAProxy-based Ingress
--     Controllers, "nw-ne-openshift-ingress"), and Gateway API is GA since
--     OCP 4.19 (4.19 release notes).
--   line 48 — SCCs "replace" PodSecurityPolicy: PSP was removed in
--     Kubernetes 1.25; OCP runs SCCs and Pod Security Admission side by
--     side. restricted-v2 / restricted-v3 defaults: 4.22 default SCC table.
--   line 68 — EUS "permits skipping the odd version": the control plane
--     still goes 4.y -> 4.y+1 -> 4.y+2; only the non-master machine config
--     pools pause (4.22, "Performing Control Plane Only updates").
--   line 76 — an SCC ranking "per the certification guide" that Red Hat
--     does not publish; the 4.22 default SCC table calls privileged "the
--     most relaxed" and restricted-v3 the most restrictive a new
--     installation provides.
--   docker-kubernetes.sql line 43 — explanation names "nginx-ingress"; the
--     community ingress-nginx controller was retired in March 2026
--     (Kubernetes blog, 2025-11-11); Traefik and HAProxy Ingress are on
--     kubernetes.io's Ingress controllers page.
--   terraform-ansible-helm.sql line 83 — helm show values bitnami/nginx
--     (Bitnami moved its images to bitnamilegacy, Aug 2025); now
--     prometheus-community/prometheus (helm show values run with Helm
--     v4.3.3 by the SynfraCore team on 2026-12-23, chart 31.3.1).
-- The seed files are updated to the same new text.
--
-- Matching: the ids are gen_random_uuid() values made when the seeds ran
-- on production, so they are not in the repo. Each row is found by the
-- table's UNIQUE key (academy_slug, technology_slug, section_slug,
-- question) AND every other column's expected current text (options,
-- correct_index, explanation, difficulty); its id is saved in the backup,
-- and the UPDATE is WHERE id = <that id> AND the full old text again.
--
-- Safety:
--   - One transaction; lock_timeout 5s (row locks on 6 rows only).
--   - A database with no devops/openshift, devops/kubernetes or
--     devops/helm quiz rows at all (fresh build from baseline +
--     migrations, before the seeds) is left alone. Otherwise:
--   - All 6 rows must be exactly the old text (then they are changed) or
--     exactly the new text (then nothing happens: re-running is safe).
--     Anything else — a row missing, edited, or a mix of old and new —
--     RAISEs and the whole transaction rolls back: nothing changes.
--   - Before any UPDATE the 6 full rows (every column, ids and created_at
--     included) are saved to synfra_migrations.quiz_0006_backup (not
--     exposed by PostgREST; no access for anon/authenticated). The backup
--     must be empty first, else abort.
--   - Ids are not changed, so anything that refers to a question by id
--     keeps pointing at it.
--   - Final check: 6 rows with the new text, ids equal to the backup's,
--     none left with its full old text (docker-kubernetes line 43 keeps
--     its question and options; terraform-ansible-helm line 83 keeps its
--     options and explanation).
-- =====================================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

CREATE SCHEMA IF NOT EXISTS synfra_migrations;
REVOKE ALL ON SCHEMA synfra_migrations FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON SCHEMA synfra_migrations FROM anon, authenticated';
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS synfra_migrations.quiz_0006_backup (
  LIKE public.quiz_questions,
  src          text        NOT NULL,
  backed_up_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (id)
);
REVOKE ALL ON synfra_migrations.quiz_0006_backup FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON synfra_migrations.quiz_0006_backup FROM anon, authenticated';
  END IF;
END $$;

-- Expected old text (verbatim from the seed files) and the new text.
-- src = <seed>:<line>: ops = docs/quiz-questions-openshift-python-shell.sql,
-- dk = docs/quiz-questions-docker-kubernetes.sql,
-- tah = docs/quiz-questions-terraform-ansible-helm.sql.
CREATE TEMP TABLE quiz_0006_expect (
  src text PRIMARY KEY,
  technology_slug text NOT NULL, section_slug text NOT NULL,
  old_question text NOT NULL, old_options jsonb NOT NULL, old_correct_index integer NOT NULL,
  old_explanation text, old_difficulty text NOT NULL,
  new_question text NOT NULL, new_options jsonb NOT NULL, new_correct_index integer NOT NULL,
  new_explanation text, new_difficulty text NOT NULL
) ON COMMIT DROP;

INSERT INTO quiz_0006_expect VALUES
  ('ops:47', 'openshift', 'overview',
   'What is the single biggest architectural difference between OpenShift Routes and Kubernetes Ingress?',
   '["They are identical, just named differently", "Routes are HAProxy-based and built into every OCP cluster by default -- vanilla Kubernetes Ingress requires you to install and manage your own Ingress controller", "Ingress is more powerful and supports more TLS modes than Routes", "Routes only work with HTTP, never HTTPS"]'::jsonb, 1,
   'This is the first thing most OCP-vs-Kubernetes comparisons lead with: Ingress needs an external controller you choose and manage yourself, while Routes ship as a built-in, HAProxy-backed part of the platform.', 'beginner',
   'How do OpenShift Routes relate to Kubernetes Ingress on an OpenShift cluster?',
   '["They are identical, just named differently", "Routes are served by the HAProxy-based router built into every OCP cluster, and OCP also accepts Kubernetes Ingress objects and creates a Route for each one -- on vanilla Kubernetes an Ingress does nothing until you install an Ingress controller yourself", "Ingress is more powerful and supports more TLS modes than Routes", "Routes only work with HTTP, never HTTPS"]'::jsonb, 1,
   'Every OCP cluster runs the Ingress Operator, which deploys an HAProxy-based Ingress Controller that serves Routes; OCP also turns each Ingress object into a Route it manages for you, so Ingress works too. Routes offer more (passthrough and re-encrypt TLS, for example), and since OCP 4.19 the Gateway API is also generally available. On vanilla Kubernetes an Ingress needs a controller you choose and run yourself.', 'beginner'),
  ('ops:48', 'openshift', 'overview',
   'What replaces Kubernetes'' PodSecurityPolicy in OpenShift, and how does its default behavior compare?',
   '["Nothing -- OCP does not enforce pod security by default", "Security Context Constraints (SCCs) -- OCP''s default SCC (restricted-v2) is stricter than vanilla Kubernetes'' defaults, blocking root by default", "NetworkPolicy objects", "RBAC ClusterRoles"]'::jsonb, 1,
   'SCCs are OCP-specific and applied automatically to every pod; the default restricted-v2 SCC blocks running as root, which is stricter than an unconfigured vanilla Kubernetes cluster.', 'beginner',
   'What does OpenShift use to control pod security, and how does its default compare with vanilla Kubernetes?',
   '["Nothing -- OCP does not enforce pod security by default", "Security Context Constraints (SCCs), checked on every pod alongside Pod Security Admission -- the default SCC for authenticated users (restricted-v2, or restricted-v3 on new installations of current releases) blocks running as root, stricter than an unconfigured vanilla Kubernetes cluster", "NetworkPolicy objects", "RBAC ClusterRoles"]'::jsonb, 1,
   'Kubernetes removed PodSecurityPolicy in 1.25 and uses Pod Security Admission instead. OpenShift enforces SCCs on every pod and also runs Pod Security Admission; a pod must pass both. The default restricted-v2 SCC (restricted-v3 on new installations of current releases) drops ALL capabilities and requires a UID from the namespace''s range, so pods can''t run as root -- stricter than an unconfigured vanilla Kubernetes cluster.', 'beginner'),
  ('ops:68', 'openshift', 'advanced',
   'What is the correct upgrade path from OCP 4.12 to OCP 4.14, and why does it matter?',
   '["Upgrade directly from 4.12 to 4.14 in one step, always", "Upgrade sequentially through 4.13 first (4.12 -> 4.13 -> 4.14), unless both versions are on the same EUS (Extended Update Support) track, which permits skipping the odd version between them", "Version numbers do not matter, any upgrade path works", "Downgrade to 4.11 first, then upgrade to 4.14"]'::jsonb, 1,
   'Sequential minor-version upgrades are the default rule; EUS channels (even versions only, like 4.12 and 4.14) are the specific, supported exception that allows skipping the odd version in between.', 'advanced',
   'What is the correct upgrade path from OCP 4.12 to OCP 4.14, and why does it matter?',
   '["Upgrade directly from 4.12 to 4.14 in one step, always", "Through 4.13 (4.12 -> 4.13 -> 4.14): the control plane always updates one minor version at a time; between EUS versions (even ones, like 4.12 and 4.14) a Control Plane Only update pauses the worker machine config pools, so worker nodes restart fewer times", "Version numbers do not matter, any upgrade path works", "Downgrade to 4.11 first, then upgrade to 4.14"]'::jsonb, 1,
   'OpenShift never skips a minor version on the control plane: even an EUS-to-EUS update goes 4.12 -> 4.13 -> 4.14. What EUS adds is the Control Plane Only update: pause all non-master machine config pools, update 4.y -> 4.y+1 -> 4.y+2, then unpause them, which cuts the total update time and the number of times worker nodes restart.', 'advanced'),
  ('ops:76', 'openshift', 'certification',
   'Which SCCs are, from least to most privileged, correctly ordered per the certification guide''s reference list?',
   '["privileged -> anyuid -> restricted-v2", "restricted-v2 -> restricted -> nonroot -> anyuid -> hostmount-anyuid -> privileged", "anyuid -> restricted -> privileged -> restricted-v2", "There is no defined ordering between SCCs"]'::jsonb, 1,
   'restricted-v2 (OCP 4.11+ default) is the most restrictive, escalating through restricted, nonroot, and anyuid, up to hostmount-anyuid and finally privileged, which grants full host-level access.', 'advanced',
   'In the OpenShift docs'' table of default SCCs, which one is described as the most relaxed and which as the most restrictive?',
   '["restricted-v2 is the most relaxed; privileged is the most restrictive", "privileged is the most relaxed (any user, host features; for cluster administration only); restricted-v3 is the most restrictive one a new installation provides (restricted-v2 plus a required Linux user namespace)", "anyuid is the most relaxed; nonroot is the most restrictive", "All default SCCs grant the same privileges; they differ only in name"]'::jsonb, 1,
   'The docs list the default SCCs in a table, not a strict ranking, but they call privileged the most relaxed SCC (use it only for cluster administration) and restricted-v3 the most restrictive SCC a new installation provides: restricted-v2 plus hostUsers: false. In between, anyuid allows any UID, hostmount-anyuid adds host mounts, and restricted-v2 (the default for authenticated users) drops ALL capabilities. A custom SCC can still be stricter than restricted-v3.', 'advanced'),
  ('dk:43', 'kubernetes', 'fundamentals',
   'Why is an Ingress resource alone not enough to route external traffic into a cluster?',
   '["Ingress resources are purely documentation and have no function", "Ingress needs an Ingress Controller actually running in the cluster to do anything -- the resource alone defines routing rules with nothing to enforce them", "Ingress only works with ClusterIP Services, never LoadBalancer", "Ingress requires a paid Kubernetes distribution"]'::jsonb, 1,
   'This is a common beginner misconception -- creating an Ingress object with no controller installed (nginx-ingress, an cloud-managed one, etc.) results in rules that are simply never acted on.', 'beginner',
   'Why is an Ingress resource alone not enough to route external traffic into a cluster?',
   '["Ingress resources are purely documentation and have no function", "Ingress needs an Ingress Controller actually running in the cluster to do anything -- the resource alone defines routing rules with nothing to enforce them", "Ingress only works with ClusterIP Services, never LoadBalancer", "Ingress requires a paid Kubernetes distribution"]'::jsonb, 1,
   'This is a common beginner misconception -- creating an Ingress object with no controller installed (Traefik, HAProxy Ingress, a cloud provider''s controller, etc.; the community ingress-nginx controller was retired in March 2026) results in rules that are simply never acted on. The Gateway API is the newer way in, and it also needs an implementation running in the cluster.', 'beginner'),
  ('tah:83', 'helm', 'fundamentals',
   'Before installing a chart from a repository, what does helm show values bitnami/nginx let you do?',
   '["It installs the chart with default values immediately", "It displays the chart''s full default values.yaml content, so you can see every configurable option before deciding what to override with --values or --set", "It shows the values currently applied to an existing, already-installed release", "It only works for locally-created charts, not repository charts"]'::jsonb, 1,
   'This is the standard way to discover what a third-party chart actually supports configuring before writing your own override file -- helm get values, by contrast, shows values for an already-installed release rather than an uninstalled chart.', 'beginner',
   'Before installing a chart from a repository, what does helm show values prometheus-community/prometheus let you do?',
   '["It installs the chart with default values immediately", "It displays the chart''s full default values.yaml content, so you can see every configurable option before deciding what to override with --values or --set", "It shows the values currently applied to an existing, already-installed release", "It only works for locally-created charts, not repository charts"]'::jsonb, 1,
   'This is the standard way to discover what a third-party chart actually supports configuring before writing your own override file -- helm get values, by contrast, shows values for an already-installed release rather than an uninstalled chart.', 'beginner');

DO $$
DECLARE
  e record; rc integer;
  n_old integer := 0; n_new integer := 0;
BEGIN
  IF (SELECT count(*) FROM quiz_0006_expect) <> 6 THEN RAISE EXCEPTION '0006: expected 6 rows in the expectation list'; END IF;

  -- A database with none of these quiz rows at all (a fresh build from
  -- baseline + migrations, before any seed) has nothing to correct.
  -- Production has them, so it never takes this path.
  IF NOT EXISTS (SELECT 1 FROM public.quiz_questions
                  WHERE academy_slug = 'devops' AND technology_slug IN ('openshift', 'kubernetes', 'helm')) THEN
    RAISE NOTICE '0006: no devops/openshift, kubernetes or helm quiz rows in this database: nothing to correct';
    RETURN;
  END IF;

  -- 1. Every row must be exactly the old text or exactly the new text.
  FOR e IN SELECT * FROM quiz_0006_expect ORDER BY src LOOP
    PERFORM 1 FROM public.quiz_questions q
     WHERE q.academy_slug = 'devops' AND q.technology_slug = e.technology_slug AND q.section_slug = e.section_slug
       AND q.question = e.old_question AND q.options = e.old_options AND q.correct_index = e.old_correct_index
       AND q.explanation IS NOT DISTINCT FROM e.old_explanation AND q.difficulty = e.old_difficulty;
    IF FOUND THEN n_old := n_old + 1; CONTINUE; END IF;
    PERFORM 1 FROM public.quiz_questions q
     WHERE q.academy_slug = 'devops' AND q.technology_slug = e.technology_slug AND q.section_slug = e.section_slug
       AND q.question = e.new_question AND q.options = e.new_options AND q.correct_index = e.new_correct_index
       AND q.explanation IS NOT DISTINCT FROM e.new_explanation AND q.difficulty = e.new_difficulty;
    IF FOUND THEN n_new := n_new + 1; CONTINUE; END IF;
    RAISE EXCEPTION '0006: the row from seed % (devops/%/%) is neither the expected old text nor the new text: aborting, nothing changed', e.src, e.technology_slug, e.section_slug;
  END LOOP;

  IF n_new = 6 THEN
    RAISE NOTICE '0006: all 6 rows already have the new text: nothing to do';
    RETURN;
  END IF;
  IF n_old <> 6 THEN
    RAISE EXCEPTION '0006: mixed state (% old, % new): aborting, nothing changed', n_old, n_new;
  END IF;

  -- 2. Back up the 6 full rows first.
  IF EXISTS (SELECT 1 FROM synfra_migrations.quiz_0006_backup) THEN
    RAISE EXCEPTION '0006: synfra_migrations.quiz_0006_backup is not empty: aborting, nothing changed';
  END IF;
  INSERT INTO synfra_migrations.quiz_0006_backup
    (id, academy_slug, technology_slug, section_slug, question, options, correct_index, explanation, difficulty, created_at, src)
  SELECT q.id, q.academy_slug, q.technology_slug, q.section_slug, q.question, q.options, q.correct_index, q.explanation, q.difficulty, q.created_at, x.src
    FROM quiz_0006_expect x
    JOIN public.quiz_questions q
      ON q.academy_slug = 'devops' AND q.technology_slug = x.technology_slug AND q.section_slug = x.section_slug
     AND q.question = x.old_question;
  GET DIAGNOSTICS rc = ROW_COUNT;
  IF rc <> 6 THEN RAISE EXCEPTION '0006: backed up % rows, expected 6', rc; END IF;

  -- 3. Update each row by id AND its full current (old) text.
  FOR e IN SELECT x.*, b.id AS row_id FROM quiz_0006_expect x JOIN synfra_migrations.quiz_0006_backup b USING (src) LOOP
    UPDATE public.quiz_questions q
       SET question = e.new_question, options = e.new_options, correct_index = e.new_correct_index,
           explanation = e.new_explanation, difficulty = e.new_difficulty
     WHERE q.id = e.row_id
       AND q.academy_slug = 'devops' AND q.technology_slug = e.technology_slug AND q.section_slug = e.section_slug
       AND q.question = e.old_question AND q.options = e.old_options AND q.correct_index = e.old_correct_index
       AND q.explanation IS NOT DISTINCT FROM e.old_explanation AND q.difficulty = e.old_difficulty;
    GET DIAGNOSTICS rc = ROW_COUNT;
    IF rc <> 1 THEN RAISE EXCEPTION '0006: update of seed % (id %) touched % rows, expected 1', e.src, e.row_id, rc; END IF;
  END LOOP;

  -- 4. Final check.
  IF (SELECT count(*) FROM quiz_0006_expect x
        JOIN synfra_migrations.quiz_0006_backup b USING (src)
        JOIN public.quiz_questions q ON q.id = b.id
       WHERE q.question = x.new_question AND q.options = x.new_options AND q.correct_index = x.new_correct_index
         AND q.explanation IS NOT DISTINCT FROM x.new_explanation AND q.difficulty = x.new_difficulty) <> 6 THEN
    RAISE EXCEPTION '0006: final check failed: not all 6 ids carry the new text';
  END IF;
  IF EXISTS (SELECT 1 FROM public.quiz_questions q JOIN quiz_0006_expect x
                ON q.technology_slug = x.technology_slug AND q.section_slug = x.section_slug
               AND q.question = x.old_question AND q.options = x.old_options
               AND q.correct_index = x.old_correct_index AND q.explanation IS NOT DISTINCT FROM x.old_explanation
               AND q.difficulty = x.old_difficulty
              WHERE q.academy_slug = 'devops') THEN
    RAISE EXCEPTION '0006: final check failed: a row still has its full old text';
  END IF;
  RAISE NOTICE '0006: 6 rows backed up and updated';
END $$;

COMMIT;
