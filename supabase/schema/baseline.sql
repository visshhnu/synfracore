-- =====================================================================
-- SynfraCore — database BASELINE: production's public schema, exactly.
-- File: supabase/schema/baseline.sql
--
-- Source of truth for the database schema (owner decision 2026-12-16:
-- GitHub is the single source of truth for everything). Production =
-- this file + every supabase/migrations/NNNN_*.sql whose header says
-- "status: applied", in number order. `npm run check:db-drift` proves it
-- against a fresh schema-only dump of production (docs/OPERATIONAL-GUIDE.md,
-- "Database schema: source of truth and monthly drift check").
--
-- Made from supabase/schema/prod-schema-2026-12-16.sql (pg_dump 17.12
-- --schema-only --schema=public --no-owner of production, server 17.6).
-- Changes from that dump, nothing else:
--   * the "\restrict <key>" / "\unrestrict <key>" lines are removed (a
--     random key per dump, not schema);
--   * CREATE SCHEMA public -> CREATE SCHEMA IF NOT EXISTS public (every
--     Postgres database already has it);
--   * the guard below, and BEGIN ... COMMIT around the schema;
--   * REVOKE lines before production's GRANTs and default privileges, so
--     the result does not depend on default privileges already set in the
--     target database. Production's own GRANT/REVOKE lines are unchanged.
-- Function bodies are byte-for-byte production's, including the CRLF line
-- endings inside is_admin() and relink_user_id() (pasted from Windows into
-- the SQL Editor). .gitattributes stores this file with -text so git
-- never rewrites them.
--
-- Idempotent: if public.users already exists the file does nothing; if the
-- public schema has other tables but no users table it refuses (it only
-- builds from empty). One transaction: an error leaves nothing behind.
--
-- NEVER run this against production. It is for an EMPTY Postgres 17:
-- scratch tests, the drift check, a self-hosted or disaster-recovery
-- rebuild. Needs the Supabase roles (anon, authenticated, service_role,
-- supabase_admin) and auth.jwt(): on plain Postgres run
-- scripts/backup/sql/supabase-compat.sql first. Run it with psql, on its
-- own (it uses psql's \if and \quit):
--   psql -X -v ON_ERROR_STOP=1 -f supabase/schema/baseline.sql
--
-- Not in this file (not in a public-schema dump; owner to confirm, see
-- docs/db-drift-report-2026-12-16.md): the event trigger that calls
-- public.rls_auto_enable(), and everything outside the public schema
-- (auth, storage, extensions, roles).
-- =====================================================================

\set ON_ERROR_STOP on
SELECT EXISTS (SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
               WHERE n.nspname = 'public' AND c.relname = 'users' AND c.relkind = 'r') AS synfra_baseline_present,
       EXISTS (SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
               WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm', 'f', 'S')) AS synfra_public_not_empty
\gset
\if :synfra_baseline_present
  \echo 'baseline.sql: public.users already exists - nothing to do.'
  \quit
\elif :synfra_public_not_empty
  DO $$ BEGIN RAISE EXCEPTION 'baseline.sql: the public schema is not empty and has no users table - this file only builds from empty. Nothing changed.'; END $$;
\endif
--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.12

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

-- baseline: everything below is one transaction.
BEGIN;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA IF NOT EXISTS public;


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS 'standard public schema';


--
-- Name: is_admin(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.is_admin() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    AS $$
  SELECT EXISTS (
    SELECT 1 FROM users
    WHERE id = (SELECT auth.jwt()->>'sub') AND role = 'admin'
  );
$$;


--
-- Name: relink_user_id(text, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.relink_user_id(old_id text, new_id text) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  UPDATE users SET id = new_id, updated_at = now() WHERE id = old_id;
  UPDATE user_domain_preferences SET user_id = new_id WHERE user_id = old_id;
  UPDATE lesson_progress SET user_id = new_id WHERE user_id = old_id;
  UPDATE roadmap_progress SET user_id = new_id WHERE user_id = old_id;
  UPDATE bookmarks SET user_id = new_id WHERE user_id = old_id;
  UPDATE quiz_attempts SET user_id = new_id WHERE user_id = old_id;
  UPDATE recent_activity SET user_id = new_id WHERE user_id = old_id;
  UPDATE paper_attempts SET user_id = new_id WHERE user_id = old_id;
END;
$$;


--
-- Name: rls_auto_enable(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.rls_auto_enable() RETURNS event_trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: academies; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.academies (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    description text,
    icon_url text,
    is_active boolean DEFAULT true NOT NULL,
    sort_order integer DEFAULT 0
);


--
-- Name: attempt_responses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.attempt_responses (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    attempt_id uuid NOT NULL,
    question_id uuid NOT NULL,
    shown_option_order uuid[] NOT NULL,
    selected_option_id uuid,
    is_correct boolean,
    numeric_answer numeric
);


--
-- Name: badges; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.badges (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    icon_url text
);


--
-- Name: bookmarks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bookmarks (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    academy_slug text NOT NULL,
    technology_slug text NOT NULL,
    section_slug text DEFAULT 'overview'::text NOT NULL,
    title text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: certificates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.certificates (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    course_id uuid NOT NULL,
    issued_at timestamp with time zone DEFAULT now() NOT NULL,
    cert_code text NOT NULL
);


--
-- Name: challenge_submissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.challenge_submissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    challenge_id uuid NOT NULL,
    user_id text NOT NULL,
    submitted_at timestamp with time zone DEFAULT now() NOT NULL,
    score numeric,
    rank integer
);


--
-- Name: challenges; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.challenges (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    academy_id uuid NOT NULL,
    title text NOT NULL,
    description text,
    why_it_matters text,
    tier text DEFAULT 'micro'::text NOT NULL,
    difficulty text DEFAULT 'beginner'::text NOT NULL,
    est_minutes integer,
    starts_at timestamp with time zone NOT NULL,
    ends_at timestamp with time zone NOT NULL,
    xp_reward integer DEFAULT 100 NOT NULL
);


--
-- Name: courses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.courses (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    academy_id uuid NOT NULL,
    slug text NOT NULL,
    title text NOT NULL,
    description text,
    difficulty text DEFAULT 'beginner'::text,
    is_paid boolean DEFAULT false NOT NULL,
    sort_order integer DEFAULT 0
);


--
-- Name: error_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.error_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    message text NOT NULL,
    stack text,
    route text,
    user_agent text,
    user_id text,
    source text NOT NULL,
    digest text,
    CONSTRAINT error_logs_source_check CHECK ((source = ANY (ARRAY['client-boundary'::text, 'global-boundary'::text, 'unhandled'::text, 'server'::text])))
);


--
-- Name: government_schemes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.government_schemes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    short_description text NOT NULL,
    sector text[] NOT NULL,
    scheme_type text NOT NULL,
    administering_body text NOT NULL,
    benefit_summary text NOT NULL,
    status text NOT NULL,
    superseded_by text,
    official_source_url text NOT NULL,
    verified_date date NOT NULL,
    review_frequency_days integer DEFAULT 90 NOT NULL,
    next_review_date date GENERATED ALWAYS AS ((verified_date + review_frequency_days)) STORED,
    notes_on_ambiguity text,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT government_schemes_scheme_type_check CHECK ((scheme_type = ANY (ARRAY['subsidy'::text, 'tax-benefit'::text, 'term-loan'::text, 'grant'::text, 'interest-subvention'::text, 'equity-fund'::text]))),
    CONSTRAINT government_schemes_status_check CHECK ((status = ANY (ARRAY['active'::text, 'closing-soon'::text, 'expired'::text, 'superseded'::text, 'phase-transition'::text])))
);


--
-- Name: lesson_progress; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lesson_progress (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    academy_slug text NOT NULL,
    technology_slug text NOT NULL,
    section_slug text DEFAULT 'overview'::text NOT NULL,
    status text DEFAULT 'in_progress'::text NOT NULL,
    completed_at timestamp with time zone,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: lessons; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.lessons (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    module_id uuid NOT NULL,
    title text NOT NULL,
    content_type text DEFAULT 'article'::text NOT NULL,
    difficulty text DEFAULT 'beginner'::text NOT NULL,
    hook_text text,
    analogy_text text,
    diagram_url text,
    example_body text,
    try_it_prompt text,
    content_body text,
    video_url text,
    lab_config jsonb,
    xp_value integer DEFAULT 10 NOT NULL,
    sort_order integer DEFAULT 0,
    is_beginner_ready boolean GENERATED ALWAYS AS (((hook_text IS NOT NULL) AND (analogy_text IS NOT NULL) AND (diagram_url IS NOT NULL))) STORED
);


--
-- Name: modules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.modules (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    course_id uuid NOT NULL,
    title text NOT NULL,
    sort_order integer DEFAULT 0
);


--
-- Name: paper_attempts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.paper_attempts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    paper_id uuid NOT NULL,
    question_order uuid[] NOT NULL,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    submitted_at timestamp with time zone,
    time_taken_seconds integer,
    score numeric,
    total integer
);


--
-- Name: plans; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.plans (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    price_cents integer NOT NULL,
    currency text DEFAULT 'INR'::text NOT NULL,
    billing_period text DEFAULT 'monthly'::text NOT NULL
);


--
-- Name: practice_results; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.practice_results (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    kind text NOT NULL,
    item_id text NOT NULL,
    score integer NOT NULL,
    total integer NOT NULL,
    detail jsonb,
    client_ref text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT practice_results_check CHECK (((total >= 1) AND (score <= total))),
    CONSTRAINT practice_results_kind_check CHECK ((kind = ANY (ARRAY['emr'::text, 'daily'::text, 'interview'::text, 'practice-set'::text, 'question-bank'::text]))),
    CONSTRAINT practice_results_score_check CHECK ((score >= 0))
);


--
-- Name: progress; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.progress (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    lesson_id uuid NOT NULL,
    status text DEFAULT 'not_started'::text NOT NULL,
    score numeric,
    completed_at timestamp with time zone
);


--
-- Name: pyq_collections; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pyq_collections (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    slug text NOT NULL,
    subject text NOT NULL,
    title text NOT NULL,
    exam_paper text NOT NULL,
    year integer NOT NULL,
    is_premium boolean DEFAULT true NOT NULL,
    question_count integer NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT pyq_collections_exam_paper_check CHECK ((exam_paper = ANY (ARRAY['paper-1'::text, 'paper-2'::text, 'paper-3'::text, 'essay'::text, 'gs1'::text, 'gs2'::text, 'gs3'::text, 'gs4'::text])))
);


--
-- Name: pyq_model_answers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pyq_model_answers (
    question_id uuid NOT NULL,
    model_answer text NOT NULL,
    examiner_notes text,
    source_note text NOT NULL
);


--
-- Name: pyq_questions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pyq_questions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    collection_id uuid NOT NULL,
    sort_order integer NOT NULL,
    section text,
    question_number text NOT NULL,
    marks integer NOT NULL,
    word_limit integer,
    question_text text NOT NULL
);


--
-- Name: question_answers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.question_answers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    question_id uuid NOT NULL,
    correct_option_id uuid,
    explanation text NOT NULL,
    source_note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    correct_numeric_answer numeric,
    CONSTRAINT question_answers_exactly_one_answer_shape CHECK ((((correct_option_id IS NOT NULL) AND (correct_numeric_answer IS NULL)) OR ((correct_option_id IS NULL) AND (correct_numeric_answer IS NOT NULL))))
);


--
-- Name: question_options; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.question_options (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    question_id uuid NOT NULL,
    sort_order integer NOT NULL,
    option_text text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: question_papers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.question_papers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    slug text NOT NULL,
    title text NOT NULL,
    exam_type text NOT NULL,
    focus_tags text[] DEFAULT '{}'::text[] NOT NULL,
    question_count integer NOT NULL,
    difficulty text DEFAULT 'standard'::text NOT NULL,
    is_premium boolean DEFAULT true NOT NULL,
    sort_order integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    time_limit_minutes integer DEFAULT 60 NOT NULL,
    positive_marks numeric DEFAULT 1 NOT NULL,
    negative_marks numeric DEFAULT 0 NOT NULL
);


--
-- Name: questions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.questions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    paper_id uuid NOT NULL,
    sort_order integer NOT NULL,
    question_text text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    subject text,
    topic text,
    answer_type text DEFAULT 'mcq'::text NOT NULL,
    CONSTRAINT questions_answer_type_check CHECK ((answer_type = ANY (ARRAY['mcq'::text, 'numeric'::text])))
);


--
-- Name: quiz_attempts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quiz_attempts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    academy_slug text NOT NULL,
    technology_slug text NOT NULL,
    section_slug text DEFAULT 'overview'::text NOT NULL,
    score integer NOT NULL,
    total integer NOT NULL,
    answers jsonb,
    attempted_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: quiz_questions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quiz_questions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    academy_slug text NOT NULL,
    technology_slug text NOT NULL,
    section_slug text DEFAULT 'overview'::text NOT NULL,
    question text NOT NULL,
    options jsonb NOT NULL,
    correct_index integer NOT NULL,
    explanation text,
    difficulty text DEFAULT 'beginner'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: recent_activity; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.recent_activity (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    activity_type text NOT NULL,
    academy_slug text,
    technology_slug text,
    section_slug text,
    metadata jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: roadmap_progress; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.roadmap_progress (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    roadmap_slug text NOT NULL,
    step_index integer NOT NULL,
    completed boolean DEFAULT false NOT NULL,
    completed_at timestamp with time zone,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: scheduled_posts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.scheduled_posts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    connection_id uuid NOT NULL,
    content text NOT NULL,
    scheduled_at timestamp with time zone NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    sent_at timestamp with time zone,
    error text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT scheduled_posts_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'sent'::text, 'failed'::text])))
);


--
-- Name: social_connections; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.social_connections (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    platform text NOT NULL,
    external_id text NOT NULL,
    display_name text,
    connected_at timestamp with time zone DEFAULT now() NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    CONSTRAINT social_connections_platform_check CHECK ((platform = 'telegram'::text)),
    CONSTRAINT social_connections_status_check CHECK ((status = ANY (ARRAY['active'::text, 'revoked'::text])))
);


--
-- Name: streaks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.streaks (
    user_id text NOT NULL,
    current_streak_days integer DEFAULT 0 NOT NULL,
    longest_streak_days integer DEFAULT 0 NOT NULL,
    last_activity_date date
);


--
-- Name: subscriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.subscriptions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    plan_id uuid NOT NULL,
    academy_id uuid,
    status text DEFAULT 'active'::text NOT NULL,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone
);


--
-- Name: user_badges; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_badges (
    user_id text NOT NULL,
    badge_id uuid NOT NULL,
    earned_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: user_domain_preferences; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_domain_preferences (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    academy_slug text NOT NULL,
    interest_level text DEFAULT 'exploring'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id text NOT NULL,
    email text NOT NULL,
    full_name text NOT NULL,
    avatar_url text,
    role text DEFAULT 'learner'::text NOT NULL,
    country text,
    education_level text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    last_active_at timestamp with time zone,
    onboarding_completed boolean DEFAULT false NOT NULL,
    learner_type text,
    primary_goal text,
    current_level text,
    goal_timeline text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: xp_ledger; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.xp_ledger (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    academy_id uuid NOT NULL,
    amount integer NOT NULL,
    reason text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: academies academies_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.academies
    ADD CONSTRAINT academies_pkey PRIMARY KEY (id);


--
-- Name: academies academies_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.academies
    ADD CONSTRAINT academies_slug_key UNIQUE (slug);


--
-- Name: attempt_responses attempt_responses_attempt_id_question_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attempt_responses
    ADD CONSTRAINT attempt_responses_attempt_id_question_id_key UNIQUE (attempt_id, question_id);


--
-- Name: attempt_responses attempt_responses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attempt_responses
    ADD CONSTRAINT attempt_responses_pkey PRIMARY KEY (id);


--
-- Name: badges badges_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.badges
    ADD CONSTRAINT badges_pkey PRIMARY KEY (id);


--
-- Name: badges badges_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.badges
    ADD CONSTRAINT badges_slug_key UNIQUE (slug);


--
-- Name: bookmarks bookmarks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT bookmarks_pkey PRIMARY KEY (id);


--
-- Name: bookmarks bookmarks_user_id_academy_slug_technology_slug_section_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT bookmarks_user_id_academy_slug_technology_slug_section_slug_key UNIQUE (user_id, academy_slug, technology_slug, section_slug);


--
-- Name: certificates certificates_cert_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_cert_code_key UNIQUE (cert_code);


--
-- Name: certificates certificates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_pkey PRIMARY KEY (id);


--
-- Name: certificates certificates_user_id_course_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_user_id_course_id_key UNIQUE (user_id, course_id);


--
-- Name: challenge_submissions challenge_submissions_challenge_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.challenge_submissions
    ADD CONSTRAINT challenge_submissions_challenge_id_user_id_key UNIQUE (challenge_id, user_id);


--
-- Name: challenge_submissions challenge_submissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.challenge_submissions
    ADD CONSTRAINT challenge_submissions_pkey PRIMARY KEY (id);


--
-- Name: challenges challenges_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.challenges
    ADD CONSTRAINT challenges_pkey PRIMARY KEY (id);


--
-- Name: courses courses_academy_id_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.courses
    ADD CONSTRAINT courses_academy_id_slug_key UNIQUE (academy_id, slug);


--
-- Name: courses courses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.courses
    ADD CONSTRAINT courses_pkey PRIMARY KEY (id);


--
-- Name: error_logs error_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.error_logs
    ADD CONSTRAINT error_logs_pkey PRIMARY KEY (id);


--
-- Name: government_schemes government_schemes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.government_schemes
    ADD CONSTRAINT government_schemes_pkey PRIMARY KEY (id);


--
-- Name: government_schemes government_schemes_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.government_schemes
    ADD CONSTRAINT government_schemes_slug_key UNIQUE (slug);


--
-- Name: lesson_progress lesson_progress_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lesson_progress
    ADD CONSTRAINT lesson_progress_pkey PRIMARY KEY (id);


--
-- Name: lesson_progress lesson_progress_user_id_academy_slug_technology_slug_sectio_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lesson_progress
    ADD CONSTRAINT lesson_progress_user_id_academy_slug_technology_slug_sectio_key UNIQUE (user_id, academy_slug, technology_slug, section_slug);


--
-- Name: lessons lessons_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lessons
    ADD CONSTRAINT lessons_pkey PRIMARY KEY (id);


--
-- Name: modules modules_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.modules
    ADD CONSTRAINT modules_pkey PRIMARY KEY (id);


--
-- Name: paper_attempts paper_attempts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.paper_attempts
    ADD CONSTRAINT paper_attempts_pkey PRIMARY KEY (id);


--
-- Name: plans plans_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.plans
    ADD CONSTRAINT plans_pkey PRIMARY KEY (id);


--
-- Name: plans plans_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.plans
    ADD CONSTRAINT plans_slug_key UNIQUE (slug);


--
-- Name: practice_results practice_results_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.practice_results
    ADD CONSTRAINT practice_results_pkey PRIMARY KEY (id);


--
-- Name: progress progress_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.progress
    ADD CONSTRAINT progress_pkey PRIMARY KEY (id);


--
-- Name: progress progress_user_id_lesson_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.progress
    ADD CONSTRAINT progress_user_id_lesson_id_key UNIQUE (user_id, lesson_id);


--
-- Name: pyq_collections pyq_collections_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pyq_collections
    ADD CONSTRAINT pyq_collections_pkey PRIMARY KEY (id);


--
-- Name: pyq_collections pyq_collections_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pyq_collections
    ADD CONSTRAINT pyq_collections_slug_key UNIQUE (slug);


--
-- Name: pyq_model_answers pyq_model_answers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pyq_model_answers
    ADD CONSTRAINT pyq_model_answers_pkey PRIMARY KEY (question_id);


--
-- Name: pyq_questions pyq_questions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pyq_questions
    ADD CONSTRAINT pyq_questions_pkey PRIMARY KEY (id);


--
-- Name: question_answers question_answers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_answers
    ADD CONSTRAINT question_answers_pkey PRIMARY KEY (id);


--
-- Name: question_answers question_answers_question_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_answers
    ADD CONSTRAINT question_answers_question_id_key UNIQUE (question_id);


--
-- Name: question_options question_options_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_options
    ADD CONSTRAINT question_options_pkey PRIMARY KEY (id);


--
-- Name: question_options question_options_question_id_sort_order_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_options
    ADD CONSTRAINT question_options_question_id_sort_order_key UNIQUE (question_id, sort_order);


--
-- Name: question_papers question_papers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_papers
    ADD CONSTRAINT question_papers_pkey PRIMARY KEY (id);


--
-- Name: question_papers question_papers_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_papers
    ADD CONSTRAINT question_papers_slug_key UNIQUE (slug);


--
-- Name: questions questions_paper_id_sort_order_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.questions
    ADD CONSTRAINT questions_paper_id_sort_order_key UNIQUE (paper_id, sort_order);


--
-- Name: questions questions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.questions
    ADD CONSTRAINT questions_pkey PRIMARY KEY (id);


--
-- Name: quiz_attempts quiz_attempts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_attempts
    ADD CONSTRAINT quiz_attempts_pkey PRIMARY KEY (id);


--
-- Name: quiz_questions quiz_questions_academy_slug_technology_slug_section_slug_qu_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_questions
    ADD CONSTRAINT quiz_questions_academy_slug_technology_slug_section_slug_qu_key UNIQUE (academy_slug, technology_slug, section_slug, question);


--
-- Name: quiz_questions quiz_questions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_questions
    ADD CONSTRAINT quiz_questions_pkey PRIMARY KEY (id);


--
-- Name: recent_activity recent_activity_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recent_activity
    ADD CONSTRAINT recent_activity_pkey PRIMARY KEY (id);


--
-- Name: roadmap_progress roadmap_progress_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roadmap_progress
    ADD CONSTRAINT roadmap_progress_pkey PRIMARY KEY (id);


--
-- Name: roadmap_progress roadmap_progress_user_id_roadmap_slug_step_index_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roadmap_progress
    ADD CONSTRAINT roadmap_progress_user_id_roadmap_slug_step_index_key UNIQUE (user_id, roadmap_slug, step_index);


--
-- Name: scheduled_posts scheduled_posts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.scheduled_posts
    ADD CONSTRAINT scheduled_posts_pkey PRIMARY KEY (id);


--
-- Name: social_connections social_connections_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.social_connections
    ADD CONSTRAINT social_connections_pkey PRIMARY KEY (id);


--
-- Name: social_connections social_connections_user_id_platform_external_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.social_connections
    ADD CONSTRAINT social_connections_user_id_platform_external_id_key UNIQUE (user_id, platform, external_id);


--
-- Name: streaks streaks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.streaks
    ADD CONSTRAINT streaks_pkey PRIMARY KEY (user_id);


--
-- Name: subscriptions subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_pkey PRIMARY KEY (id);


--
-- Name: user_badges user_badges_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_badges
    ADD CONSTRAINT user_badges_pkey PRIMARY KEY (user_id, badge_id);


--
-- Name: user_domain_preferences user_domain_preferences_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_domain_preferences
    ADD CONSTRAINT user_domain_preferences_pkey PRIMARY KEY (id);


--
-- Name: user_domain_preferences user_domain_preferences_user_id_academy_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_domain_preferences
    ADD CONSTRAINT user_domain_preferences_user_id_academy_slug_key UNIQUE (user_id, academy_slug);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: xp_ledger xp_ledger_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.xp_ledger
    ADD CONSTRAINT xp_ledger_pkey PRIMARY KEY (id);


--
-- Name: idx_attempt_responses_attempt; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_attempt_responses_attempt ON public.attempt_responses USING btree (attempt_id);


--
-- Name: idx_bookmarks_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_bookmarks_user ON public.bookmarks USING btree (user_id);


--
-- Name: idx_domain_prefs_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_domain_prefs_user ON public.user_domain_preferences USING btree (user_id);


--
-- Name: idx_error_logs_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_error_logs_created_at ON public.error_logs USING btree (created_at DESC);


--
-- Name: idx_government_schemes_sector; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_government_schemes_sector ON public.government_schemes USING gin (sector);


--
-- Name: idx_government_schemes_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_government_schemes_status ON public.government_schemes USING btree (status);


--
-- Name: idx_lesson_progress_academy; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lesson_progress_academy ON public.lesson_progress USING btree (user_id, academy_slug);


--
-- Name: idx_lesson_progress_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_lesson_progress_user ON public.lesson_progress USING btree (user_id);


--
-- Name: idx_paper_attempts_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_paper_attempts_user ON public.paper_attempts USING btree (user_id, paper_id, started_at DESC);


--
-- Name: idx_practice_results_user_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_practice_results_user_created ON public.practice_results USING btree (user_id, created_at DESC);


--
-- Name: idx_progress_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_progress_user ON public.progress USING btree (user_id);


--
-- Name: idx_pyq_questions_collection; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_pyq_questions_collection ON public.pyq_questions USING btree (collection_id, sort_order);


--
-- Name: idx_question_options_question; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_question_options_question ON public.question_options USING btree (question_id);


--
-- Name: idx_questions_paper; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_questions_paper ON public.questions USING btree (paper_id, sort_order);


--
-- Name: idx_quiz_attempts_topic; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_quiz_attempts_topic ON public.quiz_attempts USING btree (academy_slug, technology_slug, section_slug);


--
-- Name: idx_quiz_attempts_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_quiz_attempts_user ON public.quiz_attempts USING btree (user_id);


--
-- Name: idx_quiz_questions_topic; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_quiz_questions_topic ON public.quiz_questions USING btree (academy_slug, technology_slug, section_slug);


--
-- Name: idx_recent_activity_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_recent_activity_user ON public.recent_activity USING btree (user_id, created_at DESC);


--
-- Name: idx_roadmap_progress_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_roadmap_progress_user ON public.roadmap_progress USING btree (user_id);


--
-- Name: idx_scheduled_posts_due; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_scheduled_posts_due ON public.scheduled_posts USING btree (status, scheduled_at);


--
-- Name: idx_scheduled_posts_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_scheduled_posts_user ON public.scheduled_posts USING btree (user_id);


--
-- Name: idx_social_connections_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_social_connections_user ON public.social_connections USING btree (user_id);


--
-- Name: idx_subscriptions_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_subscriptions_user ON public.subscriptions USING btree (user_id);


--
-- Name: idx_xp_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_xp_user ON public.xp_ledger USING btree (user_id);


--
-- Name: uq_lesson_progress_user_section; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_lesson_progress_user_section ON public.lesson_progress USING btree (user_id, academy_slug, technology_slug, section_slug);


--
-- Name: uq_practice_results_user_ref; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_practice_results_user_ref ON public.practice_results USING btree (user_id, client_ref);


--
-- Name: attempt_responses attempt_responses_attempt_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attempt_responses
    ADD CONSTRAINT attempt_responses_attempt_id_fkey FOREIGN KEY (attempt_id) REFERENCES public.paper_attempts(id) ON DELETE CASCADE;


--
-- Name: attempt_responses attempt_responses_question_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attempt_responses
    ADD CONSTRAINT attempt_responses_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.questions(id) ON DELETE CASCADE;


--
-- Name: attempt_responses attempt_responses_selected_option_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attempt_responses
    ADD CONSTRAINT attempt_responses_selected_option_id_fkey FOREIGN KEY (selected_option_id) REFERENCES public.question_options(id);


--
-- Name: bookmarks bookmarks_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT bookmarks_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED;


--
-- Name: certificates certificates_course_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE;


--
-- Name: certificates certificates_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: challenge_submissions challenge_submissions_challenge_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.challenge_submissions
    ADD CONSTRAINT challenge_submissions_challenge_id_fkey FOREIGN KEY (challenge_id) REFERENCES public.challenges(id) ON DELETE CASCADE;


--
-- Name: challenge_submissions challenge_submissions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.challenge_submissions
    ADD CONSTRAINT challenge_submissions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: challenges challenges_academy_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.challenges
    ADD CONSTRAINT challenges_academy_id_fkey FOREIGN KEY (academy_id) REFERENCES public.academies(id);


--
-- Name: courses courses_academy_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.courses
    ADD CONSTRAINT courses_academy_id_fkey FOREIGN KEY (academy_id) REFERENCES public.academies(id) ON DELETE CASCADE;


--
-- Name: lesson_progress lesson_progress_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lesson_progress
    ADD CONSTRAINT lesson_progress_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED;


--
-- Name: lessons lessons_module_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.lessons
    ADD CONSTRAINT lessons_module_id_fkey FOREIGN KEY (module_id) REFERENCES public.modules(id) ON DELETE CASCADE;


--
-- Name: modules modules_course_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.modules
    ADD CONSTRAINT modules_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE;


--
-- Name: paper_attempts paper_attempts_paper_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.paper_attempts
    ADD CONSTRAINT paper_attempts_paper_id_fkey FOREIGN KEY (paper_id) REFERENCES public.question_papers(id) ON DELETE CASCADE;


--
-- Name: paper_attempts paper_attempts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.paper_attempts
    ADD CONSTRAINT paper_attempts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED;


--
-- Name: practice_results practice_results_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.practice_results
    ADD CONSTRAINT practice_results_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: progress progress_lesson_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.progress
    ADD CONSTRAINT progress_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES public.lessons(id) ON DELETE CASCADE;


--
-- Name: progress progress_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.progress
    ADD CONSTRAINT progress_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: pyq_model_answers pyq_model_answers_question_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pyq_model_answers
    ADD CONSTRAINT pyq_model_answers_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.pyq_questions(id) ON DELETE CASCADE;


--
-- Name: pyq_questions pyq_questions_collection_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pyq_questions
    ADD CONSTRAINT pyq_questions_collection_id_fkey FOREIGN KEY (collection_id) REFERENCES public.pyq_collections(id) ON DELETE CASCADE;


--
-- Name: question_answers question_answers_correct_option_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_answers
    ADD CONSTRAINT question_answers_correct_option_id_fkey FOREIGN KEY (correct_option_id) REFERENCES public.question_options(id) ON DELETE RESTRICT;


--
-- Name: question_answers question_answers_question_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_answers
    ADD CONSTRAINT question_answers_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.questions(id) ON DELETE CASCADE;


--
-- Name: question_options question_options_question_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_options
    ADD CONSTRAINT question_options_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.questions(id) ON DELETE CASCADE;


--
-- Name: questions questions_paper_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.questions
    ADD CONSTRAINT questions_paper_id_fkey FOREIGN KEY (paper_id) REFERENCES public.question_papers(id) ON DELETE CASCADE;


--
-- Name: quiz_attempts quiz_attempts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quiz_attempts
    ADD CONSTRAINT quiz_attempts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED;


--
-- Name: recent_activity recent_activity_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recent_activity
    ADD CONSTRAINT recent_activity_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED;


--
-- Name: roadmap_progress roadmap_progress_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roadmap_progress
    ADD CONSTRAINT roadmap_progress_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED;


--
-- Name: scheduled_posts scheduled_posts_connection_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.scheduled_posts
    ADD CONSTRAINT scheduled_posts_connection_id_fkey FOREIGN KEY (connection_id) REFERENCES public.social_connections(id) ON DELETE CASCADE;


--
-- Name: scheduled_posts scheduled_posts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.scheduled_posts
    ADD CONSTRAINT scheduled_posts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: social_connections social_connections_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.social_connections
    ADD CONSTRAINT social_connections_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: streaks streaks_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.streaks
    ADD CONSTRAINT streaks_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: subscriptions subscriptions_academy_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_academy_id_fkey FOREIGN KEY (academy_id) REFERENCES public.academies(id);


--
-- Name: subscriptions subscriptions_plan_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES public.plans(id);


--
-- Name: subscriptions subscriptions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_badges user_badges_badge_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_badges
    ADD CONSTRAINT user_badges_badge_id_fkey FOREIGN KEY (badge_id) REFERENCES public.badges(id) ON DELETE CASCADE;


--
-- Name: user_badges user_badges_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_badges
    ADD CONSTRAINT user_badges_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_domain_preferences user_domain_preferences_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_domain_preferences
    ADD CONSTRAINT user_domain_preferences_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED;


--
-- Name: xp_ledger xp_ledger_academy_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.xp_ledger
    ADD CONSTRAINT xp_ledger_academy_id_fkey FOREIGN KEY (academy_id) REFERENCES public.academies(id);


--
-- Name: xp_ledger xp_ledger_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.xp_ledger
    ADD CONSTRAINT xp_ledger_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: academies; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.academies ENABLE ROW LEVEL SECURITY;

--
-- Name: social_connections admin manages connections; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admin manages connections" ON public.social_connections USING (public.is_admin());


--
-- Name: scheduled_posts admin manages scheduled posts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admin manages scheduled posts" ON public.scheduled_posts USING (public.is_admin());


--
-- Name: users admin reads all users; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "admin reads all users" ON public.users FOR SELECT USING (public.is_admin());


--
-- Name: attempt_responses; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.attempt_responses ENABLE ROW LEVEL SECURITY;

--
-- Name: badges; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;

--
-- Name: bookmarks; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

--
-- Name: certificates; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

--
-- Name: challenge_submissions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.challenge_submissions ENABLE ROW LEVEL SECURITY;

--
-- Name: challenges; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;

--
-- Name: courses; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

--
-- Name: error_logs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.error_logs ENABLE ROW LEVEL SECURITY;

--
-- Name: government_schemes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.government_schemes ENABLE ROW LEVEL SECURITY;

--
-- Name: lesson_progress; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;

--
-- Name: lessons; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;

--
-- Name: modules; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;

--
-- Name: attempt_responses own attempt responses: read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own attempt responses: read" ON public.attempt_responses FOR SELECT USING ((EXISTS ( SELECT 1
   FROM public.paper_attempts
  WHERE ((paper_attempts.id = attempt_responses.attempt_id) AND ((( SELECT (auth.jwt() ->> 'sub'::text)) = paper_attempts.user_id) OR public.is_admin())))));


--
-- Name: bookmarks own bookmarks: delete; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own bookmarks: delete" ON public.bookmarks FOR DELETE USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: bookmarks own bookmarks: read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own bookmarks: read" ON public.bookmarks FOR SELECT USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: bookmarks own bookmarks: write; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own bookmarks: write" ON public.bookmarks FOR INSERT WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: user_domain_preferences own domain prefs: delete; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own domain prefs: delete" ON public.user_domain_preferences FOR DELETE USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: user_domain_preferences own domain prefs: read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own domain prefs: read" ON public.user_domain_preferences FOR SELECT USING (((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id) OR public.is_admin()));


--
-- Name: user_domain_preferences own domain prefs: update; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own domain prefs: update" ON public.user_domain_preferences FOR UPDATE USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id)) WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: user_domain_preferences own domain prefs: write; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own domain prefs: write" ON public.user_domain_preferences FOR INSERT WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: lesson_progress own lesson progress: read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own lesson progress: read" ON public.lesson_progress FOR SELECT USING (((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id) OR public.is_admin()));


--
-- Name: lesson_progress own lesson progress: update; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own lesson progress: update" ON public.lesson_progress FOR UPDATE USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id)) WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: lesson_progress own lesson progress: write; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own lesson progress: write" ON public.lesson_progress FOR INSERT WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: paper_attempts own paper attempts: read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own paper attempts: read" ON public.paper_attempts FOR SELECT USING (((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id) OR public.is_admin()));


--
-- Name: paper_attempts own paper attempts: write; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own paper attempts: write" ON public.paper_attempts FOR INSERT WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: practice_results own practice results: read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own practice results: read" ON public.practice_results FOR SELECT TO authenticated USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: quiz_attempts own quiz attempts: read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own quiz attempts: read" ON public.quiz_attempts FOR SELECT USING (((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id) OR public.is_admin()));


--
-- Name: quiz_attempts own quiz attempts: write; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own quiz attempts: write" ON public.quiz_attempts FOR INSERT WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: recent_activity own recent activity: read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own recent activity: read" ON public.recent_activity FOR SELECT USING (((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id) OR public.is_admin()));


--
-- Name: recent_activity own recent activity: write; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own recent activity: write" ON public.recent_activity FOR INSERT WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: roadmap_progress own roadmap progress: read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own roadmap progress: read" ON public.roadmap_progress FOR SELECT USING (((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id) OR public.is_admin()));


--
-- Name: roadmap_progress own roadmap progress: update; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own roadmap progress: update" ON public.roadmap_progress FOR UPDATE USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id)) WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: roadmap_progress own roadmap progress: write; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "own roadmap progress: write" ON public.roadmap_progress FOR INSERT WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: paper_attempts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.paper_attempts ENABLE ROW LEVEL SECURITY;

--
-- Name: plans; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;

--
-- Name: practice_results; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.practice_results ENABLE ROW LEVEL SECURITY;

--
-- Name: progress; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.progress ENABLE ROW LEVEL SECURITY;

--
-- Name: academies public reads academies; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "public reads academies" ON public.academies FOR SELECT USING (true);


--
-- Name: badges public reads badges; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "public reads badges" ON public.badges FOR SELECT USING (true);


--
-- Name: challenges public reads challenges; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "public reads challenges" ON public.challenges FOR SELECT USING (true);


--
-- Name: courses public reads courses; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "public reads courses" ON public.courses FOR SELECT USING (true);


--
-- Name: government_schemes public reads government schemes; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "public reads government schemes" ON public.government_schemes FOR SELECT USING (true);


--
-- Name: lessons public reads lessons; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "public reads lessons" ON public.lessons FOR SELECT USING (true);


--
-- Name: modules public reads modules; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "public reads modules" ON public.modules FOR SELECT USING (true);


--
-- Name: plans public reads plans; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "public reads plans" ON public.plans FOR SELECT USING (true);


--
-- Name: pyq_collections public reads pyq collections; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "public reads pyq collections" ON public.pyq_collections FOR SELECT USING (true);


--
-- Name: pyq_questions public reads pyq questions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "public reads pyq questions" ON public.pyq_questions FOR SELECT USING (true);


--
-- Name: question_options public reads question options; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "public reads question options" ON public.question_options FOR SELECT USING (true);


--
-- Name: question_papers public reads question papers; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "public reads question papers" ON public.question_papers FOR SELECT USING (true);


--
-- Name: questions public reads questions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "public reads questions" ON public.questions FOR SELECT USING (true);


--
-- Name: quiz_questions public reads quiz questions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "public reads quiz questions" ON public.quiz_questions FOR SELECT USING (true);


--
-- Name: pyq_collections; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.pyq_collections ENABLE ROW LEVEL SECURITY;

--
-- Name: pyq_model_answers; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.pyq_model_answers ENABLE ROW LEVEL SECURITY;

--
-- Name: pyq_questions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.pyq_questions ENABLE ROW LEVEL SECURITY;

--
-- Name: question_answers; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.question_answers ENABLE ROW LEVEL SECURITY;

--
-- Name: question_options; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.question_options ENABLE ROW LEVEL SECURITY;

--
-- Name: question_papers; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.question_papers ENABLE ROW LEVEL SECURITY;

--
-- Name: questions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;

--
-- Name: quiz_attempts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;

--
-- Name: quiz_questions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;

--
-- Name: recent_activity; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.recent_activity ENABLE ROW LEVEL SECURITY;

--
-- Name: roadmap_progress; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.roadmap_progress ENABLE ROW LEVEL SECURITY;

--
-- Name: scheduled_posts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.scheduled_posts ENABLE ROW LEVEL SECURITY;

--
-- Name: social_connections; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.social_connections ENABLE ROW LEVEL SECURITY;

--
-- Name: streaks; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.streaks ENABLE ROW LEVEL SECURITY;

--
-- Name: subscriptions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

--
-- Name: progress user inserts own progress; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "user inserts own progress" ON public.progress FOR INSERT WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: users user inserts own record; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "user inserts own record" ON public.users FOR INSERT WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = id));


--
-- Name: challenge_submissions user inserts own submission; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "user inserts own submission" ON public.challenge_submissions FOR INSERT WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: user_badges user reads own badges; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "user reads own badges" ON public.user_badges FOR SELECT USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: certificates user reads own certificates; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "user reads own certificates" ON public.certificates FOR SELECT USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: progress user reads own progress; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "user reads own progress" ON public.progress FOR SELECT USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: users user reads own record; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "user reads own record" ON public.users FOR SELECT USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = id));


--
-- Name: streaks user reads own streak; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "user reads own streak" ON public.streaks FOR SELECT USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: challenge_submissions user reads own submissions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "user reads own submissions" ON public.challenge_submissions FOR SELECT USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: subscriptions user reads own subscriptions; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "user reads own subscriptions" ON public.subscriptions FOR SELECT USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: xp_ledger user reads own xp; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "user reads own xp" ON public.xp_ledger FOR SELECT USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: progress user updates own progress; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "user updates own progress" ON public.progress FOR UPDATE USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id)) WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: users user updates own record; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "user updates own record" ON public.users FOR UPDATE USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = id)) WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = id));


--
-- Name: streaks user updates own streak; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "user updates own streak" ON public.streaks FOR UPDATE USING ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id)) WITH CHECK ((( SELECT (auth.jwt() ->> 'sub'::text)) = user_id));


--
-- Name: user_badges; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

--
-- Name: user_domain_preferences; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.user_domain_preferences ENABLE ROW LEVEL SECURITY;

--
-- Name: users; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

--
-- Name: xp_ledger; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.xp_ledger ENABLE ROW LEVEL SECURITY;

-- baseline: start every table and function ACL from a known state, so
-- default privileges present in the target database (for example
-- scripts/backup/sql/supabase-compat.sql) cannot add grants production
-- does not have. The GRANT/REVOKE lines that follow are production's.
--

REVOKE ALL ON TABLE public.academies FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.attempt_responses FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.badges FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.bookmarks FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.certificates FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.challenge_submissions FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.challenges FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.courses FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.error_logs FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.government_schemes FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.lesson_progress FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.lessons FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.modules FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.paper_attempts FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.plans FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.practice_results FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.progress FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.pyq_collections FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.pyq_model_answers FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.pyq_questions FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.question_answers FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.question_options FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.question_papers FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.questions FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.quiz_attempts FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.quiz_questions FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.recent_activity FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.roadmap_progress FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.scheduled_posts FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.social_connections FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.streaks FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.subscriptions FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.user_badges FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.user_domain_preferences FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.users FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.xp_ledger FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.is_admin() FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.relink_user_id(old_id text, new_id text) FROM anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM anon, authenticated, service_role;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: -
--

GRANT USAGE ON SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO service_role;


--
-- Name: FUNCTION is_admin(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.is_admin() TO anon;
GRANT ALL ON FUNCTION public.is_admin() TO authenticated;


--
-- Name: FUNCTION relink_user_id(old_id text, new_id text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.relink_user_id(old_id text, new_id text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.relink_user_id(old_id text, new_id text) TO service_role;


--
-- Name: TABLE academies; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.academies TO anon;
GRANT ALL ON TABLE public.academies TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.academies TO service_role;


--
-- Name: TABLE attempt_responses; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.attempt_responses TO anon;
GRANT ALL ON TABLE public.attempt_responses TO authenticated;
GRANT ALL ON TABLE public.attempt_responses TO service_role;


--
-- Name: TABLE badges; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.badges TO anon;
GRANT ALL ON TABLE public.badges TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.badges TO service_role;


--
-- Name: TABLE bookmarks; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.bookmarks TO anon;
GRANT ALL ON TABLE public.bookmarks TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE public.bookmarks TO service_role;


--
-- Name: TABLE certificates; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.certificates TO anon;
GRANT ALL ON TABLE public.certificates TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.certificates TO service_role;


--
-- Name: TABLE challenge_submissions; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.challenge_submissions TO anon;
GRANT ALL ON TABLE public.challenge_submissions TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.challenge_submissions TO service_role;


--
-- Name: TABLE challenges; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.challenges TO anon;
GRANT ALL ON TABLE public.challenges TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.challenges TO service_role;


--
-- Name: TABLE courses; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.courses TO anon;
GRANT ALL ON TABLE public.courses TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.courses TO service_role;


--
-- Name: TABLE error_logs; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.error_logs TO anon;
GRANT ALL ON TABLE public.error_logs TO authenticated;
GRANT SELECT,INSERT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.error_logs TO service_role;


--
-- Name: TABLE government_schemes; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.government_schemes TO anon;
GRANT ALL ON TABLE public.government_schemes TO authenticated;
GRANT ALL ON TABLE public.government_schemes TO service_role;


--
-- Name: TABLE lesson_progress; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.lesson_progress TO anon;
GRANT ALL ON TABLE public.lesson_progress TO authenticated;
GRANT ALL ON TABLE public.lesson_progress TO service_role;


--
-- Name: TABLE lessons; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.lessons TO anon;
GRANT ALL ON TABLE public.lessons TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.lessons TO service_role;


--
-- Name: TABLE modules; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.modules TO anon;
GRANT ALL ON TABLE public.modules TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.modules TO service_role;


--
-- Name: TABLE paper_attempts; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.paper_attempts TO anon;
GRANT ALL ON TABLE public.paper_attempts TO authenticated;
GRANT ALL ON TABLE public.paper_attempts TO service_role;


--
-- Name: TABLE plans; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.plans TO anon;
GRANT ALL ON TABLE public.plans TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.plans TO service_role;


--
-- Name: TABLE practice_results; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.practice_results TO authenticated;
GRANT ALL ON TABLE public.practice_results TO service_role;


--
-- Name: TABLE progress; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.progress TO anon;
GRANT ALL ON TABLE public.progress TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.progress TO service_role;


--
-- Name: TABLE pyq_collections; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.pyq_collections TO anon;
GRANT ALL ON TABLE public.pyq_collections TO authenticated;
GRANT ALL ON TABLE public.pyq_collections TO service_role;


--
-- Name: TABLE pyq_model_answers; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.pyq_model_answers TO anon;
GRANT ALL ON TABLE public.pyq_model_answers TO authenticated;
GRANT ALL ON TABLE public.pyq_model_answers TO service_role;


--
-- Name: TABLE pyq_questions; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.pyq_questions TO anon;
GRANT ALL ON TABLE public.pyq_questions TO authenticated;
GRANT ALL ON TABLE public.pyq_questions TO service_role;


--
-- Name: TABLE question_answers; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.question_answers TO anon;
GRANT ALL ON TABLE public.question_answers TO authenticated;
GRANT ALL ON TABLE public.question_answers TO service_role;


--
-- Name: TABLE question_options; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.question_options TO anon;
GRANT ALL ON TABLE public.question_options TO authenticated;
GRANT ALL ON TABLE public.question_options TO service_role;


--
-- Name: TABLE question_papers; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.question_papers TO anon;
GRANT ALL ON TABLE public.question_papers TO authenticated;
GRANT ALL ON TABLE public.question_papers TO service_role;


--
-- Name: TABLE questions; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.questions TO anon;
GRANT ALL ON TABLE public.questions TO authenticated;
GRANT ALL ON TABLE public.questions TO service_role;


--
-- Name: TABLE quiz_attempts; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.quiz_attempts TO anon;
GRANT ALL ON TABLE public.quiz_attempts TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE public.quiz_attempts TO service_role;


--
-- Name: TABLE quiz_questions; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.quiz_questions TO anon;
GRANT ALL ON TABLE public.quiz_questions TO authenticated;
GRANT SELECT,INSERT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.quiz_questions TO service_role;


--
-- Name: TABLE recent_activity; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.recent_activity TO anon;
GRANT ALL ON TABLE public.recent_activity TO authenticated;
GRANT ALL ON TABLE public.recent_activity TO service_role;


--
-- Name: TABLE roadmap_progress; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.roadmap_progress TO anon;
GRANT ALL ON TABLE public.roadmap_progress TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE public.roadmap_progress TO service_role;


--
-- Name: TABLE scheduled_posts; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.scheduled_posts TO anon;
GRANT ALL ON TABLE public.scheduled_posts TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE public.scheduled_posts TO service_role;


--
-- Name: TABLE social_connections; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.social_connections TO anon;
GRANT ALL ON TABLE public.social_connections TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.social_connections TO service_role;


--
-- Name: TABLE streaks; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.streaks TO anon;
GRANT ALL ON TABLE public.streaks TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.streaks TO service_role;


--
-- Name: TABLE subscriptions; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.subscriptions TO anon;
GRANT ALL ON TABLE public.subscriptions TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.subscriptions TO service_role;


--
-- Name: TABLE user_badges; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.user_badges TO anon;
GRANT ALL ON TABLE public.user_badges TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.user_badges TO service_role;


--
-- Name: TABLE user_domain_preferences; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.user_domain_preferences TO anon;
GRANT ALL ON TABLE public.user_domain_preferences TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE public.user_domain_preferences TO service_role;


--
-- Name: TABLE users; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.users TO anon;
GRANT ALL ON TABLE public.users TO authenticated;
GRANT ALL ON TABLE public.users TO service_role;


--
-- Name: TABLE xp_ledger; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.xp_ledger TO anon;
GRANT ALL ON TABLE public.xp_ledger TO authenticated;
GRANT SELECT,REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLE public.xp_ledger TO service_role;


-- baseline: default privileges reset
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon, authenticated, service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT REFERENCES,TRIGGER,TRUNCATE,MAINTAIN ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- baseline: end of the transaction
--

COMMIT;

--
-- PostgreSQL database dump complete
--


