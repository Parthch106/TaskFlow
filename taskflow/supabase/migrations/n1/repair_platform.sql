-- REPAIR PLATFORM - Permissions & Cache Fix
-- Run this in your Supabase SQL Editor to resolve "Database error querying schema"

-- 1. Ensure schema usage
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT USAGE ON SCHEMA auth TO anon, authenticated;

-- 2. Grant Table Permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- 3. Specific permissions for Auth schema access if needed
GRANT SELECT ON auth.users TO authenticated, anon;

-- 4. Re-establish Helper Functions Permissions
GRANT EXECUTE ON FUNCTION public.get_my_role() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.get_my_team() TO authenticated, anon;

-- 5. Force Schema Cache Reload
-- This is critical to ensure PostgREST sees the new tables and columns immediately
NOTIFY pgrst, 'reload-schema';
