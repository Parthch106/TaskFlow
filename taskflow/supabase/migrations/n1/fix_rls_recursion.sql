-- RECURSION FIX - RLS Stabilization
-- Run this in your Supabase SQL Editor to resolve "Database error querying schema"

-- 1. Redefine helper functions using PL/pgSQL (prevents infinite inlining recursion)
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS text AS $$
DECLARE
  _role text;
BEGIN
  SELECT role INTO _role FROM public.profiles WHERE id = auth.uid();
  RETURN _role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.get_my_team()
RETURNS uuid AS $$
DECLARE
  _team_id uuid;
BEGIN
  SELECT team_id INTO _team_id FROM public.profiles WHERE id = auth.uid();
  RETURN _team_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 2. Update PROFILES policies (Non-recursive)
DROP POLICY IF EXISTS "Profile Visibility" ON public.profiles;
CREATE POLICY "Profile Visibility"
  ON public.profiles FOR SELECT
  USING (
    id = auth.uid() OR 
    public.get_my_role() IN ('admin', 'manager') OR
    team_id = public.get_my_team()
  );

-- 3. Update PROJECTS policies (Non-recursive)
DROP POLICY IF EXISTS "Project Visibility" ON public.projects;
CREATE POLICY "Project Visibility"
  ON public.projects FOR SELECT
  USING (
    public.get_my_role() IN ('admin', 'manager') OR 
    team_id = public.get_my_team()
  );

DROP POLICY IF EXISTS "Project Management" ON public.projects;
CREATE POLICY "Project Management"
  ON public.projects FOR ALL
  USING (
    public.get_my_role() IN ('admin', 'manager') OR 
    owner_id = auth.uid()
  );

-- 4. Update TASKS policies (Non-recursive)
DROP POLICY IF EXISTS "Task Visibility" ON public.tasks;
CREATE POLICY "Task Visibility"
  ON public.tasks FOR SELECT
  USING (
    public.get_my_role() IN ('admin', 'manager') OR 
    team_id = public.get_my_team()
  );

DROP POLICY IF EXISTS "Task Management" ON public.tasks;
CREATE POLICY "Task Management"
  ON public.tasks FOR ALL
  USING (
    public.get_my_role() IN ('admin', 'manager') OR 
    created_by = auth.uid()
  );

-- 5. Final Cache Reload
NOTIFY pgrst, 'reload-schema';
