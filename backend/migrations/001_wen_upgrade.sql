-- ============================================================================
-- Wen? Master Product Upgrade Migration (SAFE & IDEMPOTENT)
-- Run this once in Supabase Dashboard -> SQL Editor.
-- Does NOT delete any tables or existing records.
-- ============================================================================

-- 1. Optional company name on jobs (nullable; existing rows unaffected)
ALTER TABLE public.jobs
  ADD COLUMN IF NOT EXISTS company_name character varying(255);

-- 2. Decision metadata on applications (nullable; existing rows unaffected)
ALTER TABLE public.applications
  ADD COLUMN IF NOT EXISTS decision_at timestamp with time zone,
  ADD COLUMN IF NOT EXISTS decision_by uuid REFERENCES public.users(id) ON DELETE SET NULL;

-- 3. Safely widen applications_status_check to support the complete hiring lifecycle
DO $$
BEGIN
  IF EXISTS (
   SELECT 1
   FROM pg_constraint
   WHERE conname = 'applications_status_check'
   AND conrelid = 'public.applications'::regclass
  ) THEN
    ALTER TABLE public.applications DROP CONSTRAINT applications_status_check;
  END IF;

  ALTER TABLE public.applications
    ADD CONSTRAINT applications_status_check CHECK (
      status IN (
        'Applied',
        'Under Review',
        'Shortlisted',
        'Interview Scheduled',
        'Interview Completed',
        'Selected',
        'Offer Sent',
        'Offer Accepted',
        'Offer Declined',
        'Hired',
        'Rejected',
        'Withdrawn'
      )
    );
END $$;

-- 4. Persistent Notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  type character varying(64) NOT NULL,
  title character varying(255) NOT NULL,
  message text NOT NULL,
  link character varying(255),
  entity_id uuid,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_created
  ON public.notifications (user_id, created_at DESC);

-- 5. Offers table
CREATE TABLE IF NOT EXISTS public.offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  job_id uuid NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  candidate_id uuid NOT NULL REFERENCES public.candidates(id) ON DELETE CASCADE,
  recruiter_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  company_name character varying(255),
  compensation character varying(120) NOT NULL,
  currency character varying(16) NOT NULL DEFAULT 'INR',
  joining_date date,
  details text,
  status character varying(32) NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending', 'Accepted', 'Declined', 'Withdrawn')),
  responded_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_offers_application ON public.offers (application_id);
CREATE INDEX IF NOT EXISTS idx_offers_candidate ON public.offers (candidate_id);
CREATE INDEX IF NOT EXISTS idx_offers_recruiter ON public.offers (recruiter_id);

-- ============================================================================
-- 6. Row Level Security (RLS) & Privilege Hardening
-- Wen? uses custom Express JWT auth + SUPABASE_SERVICE_ROLE_KEY on the backend.
-- The service_role bypasses RLS, so backend operations keep working seamlessly.
-- Enabling RLS with NO permissive policies for anon/authenticated blocks all
-- unauthorized direct client access via SUPABASE_ANON_KEY / authenticated role.
-- ============================================================================

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;

-- Defense-in-depth: revoke direct table privileges from client-facing roles
REVOKE ALL ON TABLE public.notifications FROM anon, authenticated;
REVOKE ALL ON TABLE public.offers FROM anon, authenticated;

-- Ensure service_role retains full access for the Express backend
GRANT ALL ON TABLE public.notifications TO service_role;
GRANT ALL ON TABLE public.offers TO service_role;

-- Explicit restrictive deny-all policies (documents intent clearly)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'notifications' AND policyname = 'deny_direct_client_access_notifications'
  ) THEN
    CREATE POLICY deny_direct_client_access_notifications
      ON public.notifications
      AS RESTRICTIVE
      FOR ALL
      TO anon, authenticated
      USING (false)
      WITH CHECK (false);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'offers' AND policyname = 'deny_direct_client_access_offers'
  ) THEN
    CREATE POLICY deny_direct_client_access_offers
      ON public.offers
      AS RESTRICTIVE
      FOR ALL
      TO anon, authenticated
      USING (false)
      WITH CHECK (false);
  END IF;
END $$;
