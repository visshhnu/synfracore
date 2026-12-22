-- =====================================================================
-- Rollback for 0006 — put the 6 Kubernetes/OpenShift/Helm quiz rows back
-- =====================================================================
-- Restores every column (question, options, correct_index, explanation,
-- difficulty, slugs, created_at) of the 6 rows from
-- synfra_migrations.quiz_0006_backup, by id, then drops the backup.
-- One transaction. Aborts (nothing changes) unless the backup holds 6 rows
-- and each id still carries the full 0006 text — a row edited since 0006
-- is not overwritten. No backup table: nothing to roll back (notice).
-- =====================================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

CREATE TEMP TABLE quiz_0006_new (
  src text PRIMARY KEY, new_question text NOT NULL, new_options jsonb NOT NULL,
  new_correct_index integer NOT NULL, new_explanation text, new_difficulty text NOT NULL
) ON COMMIT DROP;
INSERT INTO quiz_0006_new VALUES
  ('ops:47', 'How do OpenShift Routes relate to Kubernetes Ingress on an OpenShift cluster?',
   '["They are identical, just named differently", "Routes are served by the HAProxy-based router built into every OCP cluster, and OCP also accepts Kubernetes Ingress objects and creates a Route for each one -- on vanilla Kubernetes an Ingress does nothing until you install an Ingress controller yourself", "Ingress is more powerful and supports more TLS modes than Routes", "Routes only work with HTTP, never HTTPS"]'::jsonb, 1,
   'Every OCP cluster runs the Ingress Operator, which deploys an HAProxy-based Ingress Controller that serves Routes; OCP also turns each Ingress object into a Route it manages for you, so Ingress works too. Routes offer more (passthrough and re-encrypt TLS, for example), and since OCP 4.19 the Gateway API is also generally available. On vanilla Kubernetes an Ingress needs a controller you choose and run yourself.', 'beginner'),
  ('ops:48', 'What does OpenShift use to control pod security, and how does its default compare with vanilla Kubernetes?',
   '["Nothing -- OCP does not enforce pod security by default", "Security Context Constraints (SCCs), checked on every pod alongside Pod Security Admission -- the default SCC for authenticated users (restricted-v2, or restricted-v3 on new installations of current releases) blocks running as root, stricter than an unconfigured vanilla Kubernetes cluster", "NetworkPolicy objects", "RBAC ClusterRoles"]'::jsonb, 1,
   'Kubernetes removed PodSecurityPolicy in 1.25 and uses Pod Security Admission instead. OpenShift enforces SCCs on every pod and also runs Pod Security Admission; a pod must pass both. The default restricted-v2 SCC (restricted-v3 on new installations of current releases) drops ALL capabilities and requires a UID from the namespace''s range, so pods can''t run as root -- stricter than an unconfigured vanilla Kubernetes cluster.', 'beginner'),
  ('ops:68', 'What is the correct upgrade path from OCP 4.12 to OCP 4.14, and why does it matter?',
   '["Upgrade directly from 4.12 to 4.14 in one step, always", "Through 4.13 (4.12 -> 4.13 -> 4.14): the control plane always updates one minor version at a time; between EUS versions (even ones, like 4.12 and 4.14) a Control Plane Only update pauses the worker machine config pools, so worker nodes restart fewer times", "Version numbers do not matter, any upgrade path works", "Downgrade to 4.11 first, then upgrade to 4.14"]'::jsonb, 1,
   'OpenShift never skips a minor version on the control plane: even an EUS-to-EUS update goes 4.12 -> 4.13 -> 4.14. What EUS adds is the Control Plane Only update: pause all non-master machine config pools, update 4.y -> 4.y+1 -> 4.y+2, then unpause them, which cuts the total update time and the number of times worker nodes restart.', 'advanced'),
  ('ops:76', 'In the OpenShift docs'' table of default SCCs, which one is described as the most relaxed and which as the most restrictive?',
   '["restricted-v2 is the most relaxed; privileged is the most restrictive", "privileged is the most relaxed (any user, host features; for cluster administration only); restricted-v3 is the most restrictive one a new installation provides (restricted-v2 plus a required Linux user namespace)", "anyuid is the most relaxed; nonroot is the most restrictive", "All default SCCs grant the same privileges; they differ only in name"]'::jsonb, 1,
   'The docs list the default SCCs in a table, not a strict ranking, but they call privileged the most relaxed SCC (use it only for cluster administration) and restricted-v3 the most restrictive SCC a new installation provides: restricted-v2 plus hostUsers: false. In between, anyuid allows any UID, hostmount-anyuid adds host mounts, and restricted-v2 (the default for authenticated users) drops ALL capabilities. A custom SCC can still be stricter than restricted-v3.', 'advanced'),
  ('dk:43', 'Why is an Ingress resource alone not enough to route external traffic into a cluster?',
   '["Ingress resources are purely documentation and have no function", "Ingress needs an Ingress Controller actually running in the cluster to do anything -- the resource alone defines routing rules with nothing to enforce them", "Ingress only works with ClusterIP Services, never LoadBalancer", "Ingress requires a paid Kubernetes distribution"]'::jsonb, 1,
   'This is a common beginner misconception -- creating an Ingress object with no controller installed (Traefik, HAProxy Ingress, a cloud provider''s controller, etc.; the community ingress-nginx controller was retired in March 2026) results in rules that are simply never acted on. The Gateway API is the newer way in, and it also needs an implementation running in the cluster.', 'beginner'),
  ('tah:83', 'Before installing a chart from a repository, what does helm show values prometheus-community/prometheus let you do?',
   '["It installs the chart with default values immediately", "It displays the chart''s full default values.yaml content, so you can see every configurable option before deciding what to override with --values or --set", "It shows the values currently applied to an existing, already-installed release", "It only works for locally-created charts, not repository charts"]'::jsonb, 1,
   'This is the standard way to discover what a third-party chart actually supports configuring before writing your own override file -- helm get values, by contrast, shows values for an already-installed release rather than an uninstalled chart.', 'beginner');

DO $$
DECLARE b record; rc integer;
BEGIN
  IF to_regclass('synfra_migrations.quiz_0006_backup') IS NULL THEN
    RAISE NOTICE '0006 rollback: no backup table: nothing to roll back';
    RETURN;
  END IF;
  IF (SELECT count(*) FROM synfra_migrations.quiz_0006_backup) <> 6 THEN
    RAISE EXCEPTION '0006 rollback: backup holds % rows, expected 6: aborting', (SELECT count(*) FROM synfra_migrations.quiz_0006_backup);
  END IF;
  FOR b IN SELECT k.*, n.new_question, n.new_options, n.new_correct_index, n.new_explanation, n.new_difficulty
             FROM synfra_migrations.quiz_0006_backup k JOIN quiz_0006_new n USING (src) LOOP
    UPDATE public.quiz_questions q
       SET academy_slug = b.academy_slug, technology_slug = b.technology_slug, section_slug = b.section_slug,
           question = b.question, options = b.options, correct_index = b.correct_index,
           explanation = b.explanation, difficulty = b.difficulty, created_at = b.created_at
     WHERE q.id = b.id AND q.question = b.new_question AND q.options = b.new_options
       AND q.correct_index = b.new_correct_index AND q.explanation IS NOT DISTINCT FROM b.new_explanation
       AND q.difficulty = b.new_difficulty;
    GET DIAGNOSTICS rc = ROW_COUNT;
    IF rc <> 1 THEN RAISE EXCEPTION '0006 rollback: id % (seed %) no longer has the full 0006 text: aborting, nothing changed', b.id, b.src; END IF;
  END LOOP;
  -- Every restored row must now equal its backup, column for column.
  IF (SELECT count(*) FROM synfra_migrations.quiz_0006_backup k JOIN public.quiz_questions q ON q.id = k.id
       WHERE (q.academy_slug, q.technology_slug, q.section_slug, q.question, q.options, q.correct_index, q.difficulty, q.created_at)
           = (k.academy_slug, k.technology_slug, k.section_slug, k.question, k.options, k.correct_index, k.difficulty, k.created_at)
         AND q.explanation IS NOT DISTINCT FROM k.explanation) <> 6 THEN
    RAISE EXCEPTION '0006 rollback: restored rows differ from the backup: aborting';
  END IF;
  DROP TABLE synfra_migrations.quiz_0006_backup;
  RAISE NOTICE '0006 rollback: 6 rows restored, backup dropped';
END $$;

COMMIT;
