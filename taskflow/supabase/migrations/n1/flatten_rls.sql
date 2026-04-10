-- FLATTENED RLS - Recursion Break
-- Run this in your Supabase SQL Editor to resolve "Database error querying schema"

-- 1. Flatten Profiles Policy
-- This is the most critical change: looking up a profile for ANY user 
-- (including yourself) must not trigger a recursive role-lookup.
DROP POLICY IF EXISTS "Profile Visibility" ON public.profiles;
CREATE POLICY "Profile Visibility"
  ON public.profiles FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- 2. Ensure Helper Functions are optimized
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS text AS $$
DECLARE
  _role text;
BEGIN
  -- We query the table directly; because the policy above is true, this won't recurse
  SELECT role INTO _role FROM public.profiles WHERE id = auth.uid();
  RETURN _role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 3. Solidify other policies (using non-recursive checks)
DROP POLICY IF EXISTS "Project Visibility" ON public.projects;
CREATE POLICY "Project Visibility"
  ON public.projects FOR SELECT
  USING (
    public.get_my_role() IN ('admin', 'manager') OR 
    team_id = (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );

DROP POLICY IF EXISTS "Task Visibility" ON public.tasks;
CREATE POLICY "Task Visibility"
  ON public.tasks FOR SELECT
  USING (
    public.get_my_role() IN ('admin', 'manager') OR 
    team_id = (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );

-- 4. Final Reload
NOTIFY pgrst, 'reload-schema';
