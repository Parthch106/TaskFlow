-- ULTIMATE INTERNAL REPAIR - The Rosetta Fix
-- This script force-syncs all 8 test accounts to match the UI-creation pattern

DO $$
DECLARE
    inst_id uuid := '00000000-0000-0000-0000-000000000000';
    alpha_team uuid := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
    bravo_team uuid := 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
    gen_ops uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    -- 1. Loop through all 8 test emails to perform the 'Rosetta' repair
    FOR i IN 1..8 LOOP
        DECLARE
            curr_id uuid; curr_email text; curr_name text; curr_role text; curr_team uuid;
        BEGIN
            -- User Config Mapping
            IF i = 1 THEN curr_email := 'admin@taskflow.dev'; curr_id := '11111111-1111-1111-1111-111111111111'; curr_name := 'Chief Admin'; curr_role := 'admin'; curr_team := gen_ops;
            ELSIF i = 2 THEN curr_email := 'manager@taskflow.dev'; curr_id := '22222222-2222-2222-2222-222222222222'; curr_name := 'Manager Alpha'; curr_role := 'manager'; curr_team := alpha_team;
            ELSIF i = 3 THEN curr_email := 'manager-bravo@taskflow.dev'; curr_id := '33333333-3333-3333-3333-333333333333'; curr_name := 'Manager Bravo'; curr_role := 'manager'; curr_team := bravo_team;
            ELSIF i = 4 THEN curr_email := 'member-a1@taskflow.dev'; curr_id := '44444444-4444-4444-4444-444444444444'; curr_name := 'Specialist A1'; curr_role := 'member'; curr_team := alpha_team;
            ELSIF i = 5 THEN curr_email := 'member-a2@taskflow.dev'; curr_id := '55555555-5555-5555-5555-555555555555'; curr_name := 'Specialist A2'; curr_role := 'member'; curr_team := alpha_team;
            ELSIF i = 6 THEN curr_email := 'member-b1@taskflow.dev'; curr_id := '66666666-6666-6666-6666-666666666666'; curr_name := 'Analyst B1'; curr_role := 'member'; curr_team := bravo_team;
            ELSIF i = 7 THEN curr_email := 'member-b2@taskflow.dev'; curr_id := '77777777-7777-7777-7777-777777777777'; curr_name := 'Analyst B2'; curr_role := 'member'; curr_team := bravo_team;
            ELSIF i = 8 THEN curr_email := 'gm@taskflow.dev'; curr_id := '88888888-8888-8888-8888-888888888888'; curr_name := 'General Manager'; curr_role := 'manager'; curr_team := gen_ops;
            END IF;

            -- A. RESET IDENTITY (Kill the old link)
            DELETE FROM auth.identities WHERE user_id = curr_id;

            -- B. CREATE PERFECT ROSETTA IDENTITY
            -- Key Discovery: id must be a random UUID, provider_id matches user_id
            INSERT INTO auth.identities (
                id, 
                user_id, 
                identity_data, 
                provider, 
                last_sign_in_at, 
                created_at, 
                updated_at, 
                provider_id
            )
            VALUES (
                uuid_generate_v4(), 
                curr_id, 
                jsonb_build_object(
                    'sub', curr_id, 
                    'email', curr_email,
                    'full_name', curr_name,
                    'email_verified', true,
                    'phone_verified', false
                ), 
                'email', 
                now(), 
                now(), 
                now(), 
                curr_id
            );

            -- C. SYNC AUTH USER METADATA
            UPDATE auth.users SET 
                email_confirmed_at = now(),
                last_sign_in_at = now(),
                updated_at = now(),
                raw_user_meta_data = jsonb_build_object(
                    'sub', curr_id,
                    'email', curr_email,
                    'full_name', curr_name,
                    'email_verified', true,
                    'phone_verified', false
                ),
                raw_app_meta_data = '{"provider":"email","providers":["email"]}'::jsonb
            WHERE id = curr_id;

            -- D. ENSURE PROFILE EXISTS
            INSERT INTO public.profiles (id, email, full_name, role, team_id)
            VALUES (curr_id, curr_email, curr_name, curr_role, curr_team)
            ON CONFLICT (id) DO UPDATE SET 
                role = curr_role, 
                team_id = curr_team;
        END;
    END LOOP;
END $$;

-- Force definitive cache refresh
NOTIFY pgrst, 'reload-schema';
