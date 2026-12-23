-- =====================================================
-- Creative Academy applications (/creative-academy)
-- =====================================================
-- The 2027 cohort application form lives on the site; every application lands
-- here for staff review before any admission offer. No payment at this stage.
-- One fixed set of questions, so answers go into real columns (easy to review
-- and export) rather than JSON.

CREATE TABLE public.academy_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  age INTEGER,
  location TEXT NOT NULL,
  education TEXT,
  has_laptop BOOLEAN NOT NULL DEFAULT false,
  laptop_specs TEXT,
  experience TEXT,
  motivation TEXT NOT NULL,
  available_12_months BOOLEAN NOT NULL DEFAULT false,
  heard_about TEXT,
  -- new | reviewing | shortlisted | admitted | declined
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.academy_applications IS
  'Applications for the C Imperium Creative Academy 2027 cohort, submitted through /creative-academy.';
COMMENT ON COLUMN public.academy_applications.status IS
  'new | reviewing | shortlisted | admitted | declined';
COMMENT ON COLUMN public.academy_applications.motivation IS
  'Why the applicant wants to join the programme.';
COMMENT ON COLUMN public.academy_applications.heard_about IS
  'How the applicant heard about C Imperium Creative Academy.';

CREATE INDEX academy_applications_created_idx ON public.academy_applications (created_at DESC);
CREATE INDEX academy_applications_status_idx ON public.academy_applications (status, created_at DESC);

ALTER TABLE public.academy_applications ENABLE ROW LEVEL SECURITY;

-- Anyone can apply (signed in or not); only staff can read/manage applications.
CREATE POLICY "Anyone applies to the academy" ON public.academy_applications
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Staff read academy applications" ON public.academy_applications
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'super_admin') OR public.has_role(auth.uid(),'staff'));

CREATE POLICY "Staff update academy applications" ON public.academy_applications
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'super_admin') OR public.has_role(auth.uid(),'staff'))
  WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'super_admin') OR public.has_role(auth.uid(),'staff'));

CREATE POLICY "Staff delete academy applications" ON public.academy_applications
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'super_admin') OR public.has_role(auth.uid(),'staff'));
