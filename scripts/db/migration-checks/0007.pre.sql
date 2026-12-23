-- Before migration 0007 (scratch only). Seeds the target row exactly as
-- the seed file had it before 0007 (cloud-strategy-foundations-security
-- line 34), plus the two neighbouring control rows (lines 33 and 35), and
-- snapshots the table to synfra_test.q0007_before.
SET client_min_messages = warning;
INSERT INTO quiz_questions (academy_slug, technology_slug, section_slug, question, options, correct_index, explanation, difficulty) VALUES
('cloud', 'cloud-fundamentals', 'intermediate', 'Why are Reserved/committed-use pricing discounts inappropriate for a workload still finding its real steady-state size?', '["Reserved pricing is always more expensive than on-demand, regardless of workload maturity", "Reserved/committed pricing requires committing to a usage baseline for 1-3 years -- locking in a size before it''s actually known wastes the discount or creates a costly mismatch", "Reserved instances cannot be used for any workload under active development", "Reserved pricing is only available for storage, never compute"]', 1, 'Committed-use discounts make sense specifically for stable, predictable workloads -- committing before the real steady-state size is known risks over- or under-provisioning against that commitment.', 'advanced'),
('cloud', 'cloud-fundamentals', 'intermediate', 'For a simple, stateless, short-duration API, what commonly rules out FaaS/serverless as the right choice?', '["FaaS cannot be used for APIs at all", "Most FaaS execution environments impose a hard duration limit (commonly cited around 15 minutes for AWS Lambda), which rules FaaS out for long-running or genuinely stateful requirements", "FaaS is always more expensive than IaaS for any workload", "FaaS requires managing the underlying OS, unlike IaaS"]', 1, 'FaaS platforms typically cap execution duration -- fine for short-lived stateless work, but a hard limiter for anything long-running or stateful.', 'intermediate'),
('cloud', 'cloud-fundamentals', 'intermediate', 'What is described as the biggest lever for real cloud cost optimization that teams frequently skip?', '["Buying the most expensive instance type available", "Right-sizing -- matching instance/resource size to actual observed usage, since a meaningful fraction of real cloud spend is genuinely idle or over-provisioned capacity nobody revisits", "Disabling all monitoring to reduce operational overhead", "Avoiding cloud entirely in favor of on-premise infrastructure"]', 1, 'Right-sizing based on actual observed usage is called out specifically because a meaningful share of real cloud spend is capacity nobody goes back to check and adjust.', 'beginner')
ON CONFLICT (academy_slug, technology_slug, section_slug, question) DO NOTHING;
CREATE SCHEMA IF NOT EXISTS synfra_test;
DROP TABLE IF EXISTS synfra_test.q0007_before;
CREATE TABLE synfra_test.q0007_before AS SELECT * FROM public.quiz_questions;
DO $$ BEGIN
  IF (SELECT count(*) FROM synfra_test.q0007_before) <> 3 THEN RAISE EXCEPTION 'pre: expected 3 seeded rows'; END IF;
END $$;
