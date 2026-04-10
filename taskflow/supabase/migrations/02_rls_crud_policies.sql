-- 02_rls_crud_policies.sql
-- EXTENDING TASKFLOW SECURITY MODEL

-- 1. PROFILES POLICIES
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles 
FOR UPDATE USING (auth.uid() = id);

-- 2. TEAMS POLICIES
DROP POLICY IF EXISTS "Teams Selection" ON public.teams;
DROP POLICY IF EXISTS "Teams Insertion" ON public.teams;
DROP POLICY IF EXISTS "Teams Update" ON public.teams;

-- (Keep the existing Team Access policy for SELECT if it exists, otherwise define it)
-- SELECT is already defined in 00_master_reboot.sql as "Team Access"

CREATE POLICY "Teams Insertion" ON public.teams 
FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Teams Update" ON public.teams 
FOR UPDATE USING (get_my_role() IN ('admin', 'manager') AND id = get_my_team());

-- 3. PROJECTS POLICIES
-- Drop the existing "Project Access" which was likely SELECT-only
DROP POLICY IF EXISTS "Project Access" ON public.projects;
DROP POLICY IF EXISTS "Project Selection" ON public.projects;
DROP POLICY IF EXISTS "Project Insertion" ON public.projects;
DROP POLICY IF EXISTS "Project Update" ON public.projects;
DROP POLICY IF EXISTS "Project Deletion" ON public.projects;

-- SELECT
CREATE POLICY "Project Selection" ON public.projects 
FOR SELECT USING (
  get_my_role() IN ('admin', 'manager') OR 
  team_id = get_my_team() OR
  owner_id = auth.uid()
);

-- INSERT (Restricted to Managers and Admins)
CREATE POLICY "Project Insertion" ON public.projects 
FOR INSERT WITH CHECK (
  get_my_role() IN ('admin', 'manager')
);

-- UPDATE
CREATE POLICY "Project Update" ON public.projects 
FOR UPDATE USING (
  get_my_role() IN ('admin', 'manager') OR 
  owner_id = auth.uid()
);

-- DELETE
CREATE POLICY "Project Deletion" ON public.projects 
FOR DELETE USING (
  get_my_role() IN ('admin', 'manager') OR 
  owner_id = auth.uid()
);

-- 4. TASKS POLICIES
DROP POLICY IF EXISTS "Task Access" ON public.tasks;
DROP POLICY IF EXISTS "Task Selection" ON public.tasks;
DROP POLICY IF EXISTS "Task Insertion" ON public.tasks;
DROP POLICY IF EXISTS "Task Update" ON public.tasks;
DROP POLICY IF EXISTS "Task Deletion" ON public.tasks;

-- SELECT
CREATE POLICY "Task Selection" ON public.tasks 
FOR SELECT USING (
  get_my_role() IN ('admin', 'manager') OR 
  team_id = get_my_team() OR
  assignee_id = auth.uid() OR
  created_by = auth.uid()
);

-- INSERT
CREATE POLICY "Task Insertion" ON public.tasks 
FOR INSERT WITH CHECK (
  auth.uid() IS NOT NULL
);

-- UPDATE
CREATE POLICY "Task Update" ON public.tasks 
FOR UPDATE USING (
  get_my_role() IN ('admin', 'manager') OR 
  created_by = auth.uid() OR 
  assignee_id = auth.uid()
);

-- DELETE (Restricted to Creator or Manager/Admin)
CREATE POLICY "Task Deletion" ON public.tasks 
FOR DELETE USING (
  get_my_role() IN ('admin', 'manager') OR 
  created_by = auth.uid()
);
