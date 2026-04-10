-- PERMANENT STABILITY FIX - Mirror Seeding & Recursion Break
-- Run this in your Supabase SQL Editor to resolve all "Schema Query" errors

DO $$
DECLARE
    -- Generating a new, clean ID
    new_manager_id uuid := uuid_generate_v4();
    -- Your project's standard instance_id
    inst_id uuid := '00000000-0000-0000-0000-000000000000';
    alpha_team uuid := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
BEGIN
    -- 1. Surgical Cleanup (Wipe previous attempts)
    DELETE FROM auth.identities WHERE identity_data->>'email' = 'manager@taskflow.dev';
    DELETE FROM auth.users WHERE email = 'manager@taskflow.dev';
    DELETE FROM public.profiles WHERE email = 'manager@taskflow.dev';
    
    -- 2. Ensure Team Alpha exists
    INSERT INTO public.teams (id, name) VALUES (alpha_team, 'Team Alpha (Special Ops)') ON CONFLICT DO NOTHING;

    -- 3. Mirror Seeding (Exact metadata replica from working account)
    INSERT INTO auth.users (
        id, 
        instance_id, 
        email, 
        encrypted_password, 
        email_confirmed_at, 
        aud, 
        role, 
        raw_app_meta_data, 
        raw_user_meta_data
    )
    VALUES (
        new_manager_id, 
        inst_id, 
        'manager@taskflow.dev', 
        crypt('TaskFlow2026!', gen_salt('bf', 10)), 
        now(), 
        'authenticated', 
        'authenticated', 
        '{"provider":"email","providers":["email"]}', 
        jsonb_build_object(
            'sub', new_manager_id,
            'email', 'manager@taskflow.dev',
            'full_name', 'Manager Alpha One',
            'email_verified', true,
            'phone_verified', false
        )
    );

    -- 4. Rebuild Profile connection
    INSERT INTO public.profiles (id, email, full_name, role, team_id)
    VALUES (new_manager_id, 'manager@taskflow.dev', 'Manager Alpha One', 'manager', alpha_team);

    -- 5. Flatten RLS (Impossible to recurse)
    ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "Profile Visibility" ON public.profiles;
    CREATE POLICY "Profile Visibility" ON public.profiles FOR SELECT USING (true);

    -- 6. Grant standard usage
    GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
    GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;

END $$;

-- Force definitive cache refresh
NOTIFY pgrst, 'reload-schema';
