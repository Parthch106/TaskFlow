-- EMAIL BYPASS - Manual Confirmed Seeding
-- Run this in your Supabase SQL Editor to bypass the rate limit

DO $$
DECLARE
    -- Using YOUR project's instance_id to ensure a perfect match
    new_user_id uuid := uuid_generate_v4();
    inst_id uuid := '00000000-0000-0000-0000-000000000000';
    alpha_team uuid := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
BEGIN
    -- 1. Ensure Team Alpha exists
    INSERT INTO public.teams (id, name) VALUES (alpha_team, 'Team Alpha (Special Ops)') ON CONFLICT DO NOTHING;

    -- 2. Insert into auth.users (Manual Confirmation)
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
        new_user_id, 
        inst_id, 
        'manager@taskflow.dev', 
        crypt('TaskFlow2026!', gen_salt('bf', 10)), 
        now(), 
        'authenticated', 
        'authenticated', 
        '{"provider":"email","providers":["email"]}', 
        '{"full_name":"Manager Alpha One"}'
    );

    -- 3. Manually create the Profile (since trigger is currently off)
    INSERT INTO public.profiles (id, email, full_name, role, team_id)
    VALUES (new_user_id, 'manager@taskflow.dev', 'Manager Alpha One', 'manager', alpha_team);

END $$;

-- Force Cache Reload
NOTIFY pgrst, 'reload-schema';
