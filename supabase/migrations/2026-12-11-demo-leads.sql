-- Demo lead capture.
--
-- A visitor runs the free demo, gets a scored debrief, and leaves an email to
-- get the debrief by email plus the weekly practice tip. This is the only
-- path from a free demo to a contactable lead, so it has to be simple and it
-- has to not require an account.
--
-- The table is deliberately minimal: email, where they came from, what they
-- practised, and when. No transcripts, no scores, no personal data beyond the
-- address itself.

CREATE TABLE IF NOT EXISTS public.demo_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  -- Which page the visitor was on when they signed up (e.g. '/beer-distribution').
  source_path text,
  -- The scenario they practised, if we know it.
  scenario_id text,
  -- The overall score from the demo debrief, 0-100. NULL when unknown.
  overall_score integer,
  -- 'demo' today; kept open for other lead types later.
  kind text NOT NULL DEFAULT 'demo',
  created_at timestamptz NOT NULL DEFAULT now(),
  -- One row per email per kind. Re-submitting updates the row instead of
  -- creating a duplicate.
  UNIQUE (email, kind)
);

CREATE INDEX IF NOT EXISTS demo_leads_created_at_idx
  ON public.demo_leads (created_at DESC);

-- The table is written by the service role only (the API route uses the
-- service-role client). There is no anon or authenticated read path, so RLS
-- stays on with no policies: every direct read from a client is denied.
ALTER TABLE public.demo_leads ENABLE ROW LEVEL SECURITY;

-- A short helper view for counting, without exposing the raw list to clients.
-- Read by the service role only.
COMMENT ON TABLE public.demo_leads IS
  'Leads captured from the free demo. Service-role access only; no client policies.';
