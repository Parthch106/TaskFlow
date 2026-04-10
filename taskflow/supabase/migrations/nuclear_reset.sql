-- ULTIMATE NUCLEAR RESET
-- WARNING: This will PERMANENTLY DELETE your public schema and all test accounts.

-- 1. KILL THE PUBLIC SCHEMA
-- This removes every table, function, and trigger in the public schema.
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

-- 2. RE-GRANT PERMISSIONS
-- Essential for Supabase roles to function in the new schema.
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO postgres, anon, authenticated, service_role;

-- 3. PURGE THE AUTH GHOSTS
-- Removes all references to @taskflow.dev in the internal tables.
DELETE FROM auth.identities WHERE identity_data->>'email' LIKE '%@taskflow.dev';
DELETE FROM auth.users WHERE email LIKE '%@taskflow.dev';
DELETE FROM auth.sessions WHERE id IN (
  SELECT s.id FROM auth.sessions s JOIN auth.users u ON s.user_id = u.id WHERE u.email LIKE '%@taskflow.dev'
);

-- 4. CLEAN THE AUTH TRIGGERS
-- Removes any hidden or conflicting triggers on the auth.users table.
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT trigger_name, event_object_table FROM information_schema.triggers WHERE event_object_schema = 'auth')
    LOOP
        EXECUTE 'DROP TRIGGER IF EXISTS ' || quote_ident(r.trigger_name) || ' ON auth.' || quote_ident(r.event_object_table) || ' CASCADE;';
    END LOOP;
END $$;

-- 5. RELOAD SCHEMA
NOTIFY pgrst, 'reload-schema';
