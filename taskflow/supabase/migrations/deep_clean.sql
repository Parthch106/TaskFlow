-- DEEP CLEAN & AUDIT - Final Emergency Recovery
-- WARNING: This strips ALL security and triggers to isolate the 500 error.

DO $$
DECLARE
    r RECORD;
    admin_id uuid := '11111111-1111-1111-1111-111111111111';
BEGIN
    -- 1. PURGE ALL TRIGGERS (Wipe the 'Ghosts')
    -- Loop through all triggers in auth and public schemas and KILL them
    FOR r IN (
        SELECT trigger_name, event_object_table, event_object_schema 
        FROM information_schema.triggers 
        WHERE event_object_schema IN ('auth', 'public')
    ) LOOP
        EXECUTE 'DROP TRIGGER IF EXISTS ' || quote_ident(r.trigger_name) || ' ON ' || quote_ident(r.event_object_schema) || '.' || quote_ident(r.event_object_table) || ' CASCADE;';
    END LOOP;

    -- 2. RECONCILE SEARCH PATHS
    -- Forcing the standard Supabase path for all core roles
    EXECUTE 'ALTER ROLE authenticator SET search_path = public, auth, extensions;';
    EXECUTE 'ALTER ROLE authenticated SET search_path = public, auth, extensions;';
    EXECUTE 'ALTER ROLE anon SET search_path = public, auth, extensions;';
    EXECUTE 'ALTER ROLE service_role SET search_path = public, auth, extensions;';

    -- 3. DISABLE RLS GLOBALLY (Diagnostic Lockdown)
    ALTER TABLE IF EXISTS public.profiles DISABLE ROW LEVEL SECURITY;
    ALTER TABLE IF EXISTS public.teams DISABLE ROW LEVEL SECURITY;
    ALTER TABLE IF EXISTS public.projects DISABLE ROW LEVEL SECURITY;
    ALTER TABLE IF EXISTS public.tasks DISABLE ROW LEVEL SECURITY;

    -- 4. VERIFY & REPAIR ADMIN (Force-Sync)
    -- Ensure the admin user row is perfectly healthy and verifiable
    UPDATE auth.users SET 
        email_confirmed_at = now(),
        last_sign_in_at = now(),
        updated_at = now(),
        raw_user_meta_data = jsonb_build_object(
            'sub', admin_id,
            'email', 'admin@taskflow.dev',
            'full_name', 'Chief Admin',
            'email_verified', true,
            'phone_verified', false
        )
    WHERE email = 'admin@taskflow.dev';

    -- Ensure identity exists properly
    INSERT INTO auth.identities (id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at, provider_id)
    VALUES (admin_id, admin_id, jsonb_build_object('sub', admin_id, 'email', 'admin@taskflow.dev'), 'email', now(), now(), now(), admin_id)
    ON CONFLICT (id) DO UPDATE SET last_sign_in_at = now();

END $$;

-- Force definitive cache refresh
NOTIFY pgrst, 'reload-schema';
ANALYZE;
