-- 10_global_profile_visibility.sql
-- TACTICAL REPAIR & SECURITY LOCKDOWN

BEGIN;

-- 1. SCHEMA REPAIR: Add missing updated_at to profiles
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profiles' AND column_name='updated_at') THEN
        ALTER TABLE public.profiles ADD COLUMN updated_at timestamptz DEFAULT now();
    END IF;
END $$;

-- 2. SECURITY POLICY: Profiles SELECT (Global Visibility)
-- Drop old policies to avoid conflicts
DROP POLICY IF EXISTS "Profile Visibility" ON public.profiles;
DROP POLICY IF EXISTS "Authenticated users can see profiles" ON public.profiles;

CREATE POLICY "Profile Visibility" ON public.profiles
FOR SELECT USING (auth.uid() IS NOT NULL);

-- 3. SECURITY POLICY: Profiles UPDATE (Self-Management)
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

CREATE POLICY "Users can update own profile" ON public.profiles
FOR UPDATE USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- 4. TEAM VISIBILITY FOR ALL AGENTS
DROP POLICY IF EXISTS "Team Access" ON public.teams;
DROP POLICY IF EXISTS "Teams Selection" ON public.teams;

CREATE POLICY "Team Visibility" ON public.teams
FOR SELECT USING (auth.uid() IS NOT NULL);

COMMIT;

-- Force definitive cache refresh
NOTIFY pgrst, 'reload-schema';
