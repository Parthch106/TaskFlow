-- NUCLEAR RESET - Platform Diagnostics
-- Run this in your Supabase SQL Editor to resolve all "Schema Query" errors

-- 1. Strip all Triggers from Auth schema
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- 2. Strip all custom Helper Functions (CASCADE removes dependent policies automatically)
DROP FUNCTION IF EXISTS public.get_my_role() CASCADE;
DROP FUNCTION IF EXISTS public.get_my_team() CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

-- 3. Globally Disable RLS (Row Level Security) for diagnostics
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks DISABLE ROW LEVEL SECURITY;

-- 4. Strip all RLS Policies
DROP POLICY IF EXISTS "Profile Visibility" ON public.profiles;
DROP POLICY IF EXISTS "Team Visibility" ON public.teams;
DROP POLICY IF EXISTS "Everyone can view teams" ON public.teams;
DROP POLICY IF EXISTS "Admins and Managers can create teams" ON public.teams;
DROP POLICY IF EXISTS "Project Visibility" ON public.projects;
DROP POLICY IF EXISTS "Project Creation" ON public.projects;
DROP POLICY IF EXISTS "Project Management" ON public.projects;
DROP POLICY IF EXISTS "Task Visibility" ON public.tasks;
DROP POLICY IF EXISTS "Task Creation" ON public.tasks;
DROP POLICY IF EXISTS "Task Management" ON public.tasks;

-- 5. Restore Base Schema Permissions
-- Remove the high-risk auth grants from earlier attempts
REVOKE ALL PRIVILEGES ON SCHEMA auth FROM anon, authenticated;
REVOKE ALL PRIVILEGES ON auth.users FROM anon, authenticated;

-- Restore standard public schema access
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;

-- 6. Force Cache Reload
NOTIFY pgrst, 'reload-schema';
