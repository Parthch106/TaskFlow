-- SURGICAL CLEANUP - Rescue Broken Users
-- Run this in your Supabase SQL Editor to clear corrupted test accounts

-- 1. Remove dependent data (Projects and Tasks) owned by test users
DELETE FROM public.tasks WHERE created_by IN (SELECT id FROM public.profiles WHERE email LIKE '%@taskflow.dev');
DELETE FROM public.projects WHERE owner_id IN (SELECT id FROM public.profiles WHERE email LIKE '%@taskflow.dev');

-- 2. Remove corrupted identities
DELETE FROM auth.identities WHERE identity_data->>'email' LIKE '%@taskflow.dev';

-- 2. Remove corrupted users from Auth
-- This will automatically cascade and delete their profiles in public.profiles
DELETE FROM auth.users 
WHERE email LIKE '%@taskflow.dev';

-- 3. Cleanup any orphaned profiles (Double-check)
DELETE FROM public.profiles 
WHERE email LIKE '%@taskflow.dev';

-- 4. Final Reload
NOTIFY pgrst, 'reload-schema';
