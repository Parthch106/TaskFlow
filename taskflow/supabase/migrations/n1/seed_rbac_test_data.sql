-- SEED DATA - TaskFlow RBAC Testing
-- Run this AFTER applying the Master Schema

-- Enable pgcrypto for password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Create Extra Mission Teams
INSERT INTO public.teams (id, name) VALUES 
('11111111-1111-1111-1111-111111111111', 'Team Alpha (Special Ops)'),
('22222222-2222-2222-2222-222222222222', 'Team Bravo (Cyber Security)')
ON CONFLICT (id) DO NOTHING;

-- 2. Mock Projects for different teams
-- Note: These are 'system-owned' projects for UI testing
-- We use a dummy owner_id that you should replace with your own ID if you want to edit them
DO $$
DECLARE
    dummy_owner_id uuid;
BEGIN
    SELECT id INTO dummy_owner_id FROM public.profiles LIMIT 1;
    
    IF dummy_owner_id IS NOT NULL THEN
        INSERT INTO public.projects (name, description, color, status, team_id, owner_id) VALUES
        ('Alpha Strike Protocol', 'Elite tactical operations for Team Alpha.', '#ef4444', 'active', '11111111-1111-1111-1111-111111111111', dummy_owner_id),
        ('Bravo Shield Init', 'Cyber-defense framework for Team Bravo.', '#06b6d4', 'active', '22222222-2222-2222-2222-222222222222', dummy_owner_id),
        ('Global Logistics', 'General cross-team infrastructure.', '#6366f1', 'completed', '00000000-0000-0000-0000-000000000000', dummy_owner_id);
    END IF;
END $$;

-- 3. Mock Tasks
DO $$
DECLARE
    alpha_proj uuid;
    bravo_proj uuid;
    dummy_owner_id uuid;
BEGIN
    SELECT id INTO alpha_proj FROM public.projects WHERE name = 'Alpha Strike Protocol' LIMIT 1;
    SELECT id INTO bravo_proj FROM public.projects WHERE name = 'Bravo Shield Init' LIMIT 1;
    SELECT id INTO dummy_owner_id FROM public.profiles LIMIT 1;

    IF alpha_proj IS NOT NULL AND dummy_owner_id IS NOT NULL THEN
        INSERT INTO public.tasks (title, project_id, team_id, priority, status, created_by) VALUES
        ('Infiltrate perimeter', alpha_proj, '11111111-1111-1111-1111-111111111111', 'urgent', 'in_progress', dummy_owner_id),
        ('Decrypt comms', alpha_proj, '11111111-1111-1111-1111-111111111111', 'high', 'todo', dummy_owner_id);
    END IF;

    IF bravo_proj IS NOT NULL AND dummy_owner_id IS NOT NULL THEN
        INSERT INTO public.tasks (title, project_id, team_id, priority, status, created_by) VALUES
        ('Fortify firewall', bravo_proj, '22222222-2222-2222-2222-222222222222', 'medium', 'done', dummy_owner_id),
        ('Trace sequence', bravo_proj, '22222222-2222-2222-2222-222222222222', 'low', 'todo', dummy_owner_id);
    END IF;
END $$;

-- 4. SEED TEST CREDENTIALS
-- Passwords for all: TaskFlow2026!
DO $$
DECLARE
    instance_id uuid := '00000000-0000-0000-0000-000000000000';
    team_alpha uuid := '11111111-1111-1111-1111-111111111111';
    team_bravo uuid := '22222222-2222-2222-2222-222222222222';
    gen_ops uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    -- Insert Users into auth.users (Security Schema)
    -- Admin 1
    INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, role, aud)
    VALUES ('aaaaaaaa-0000-0000-0000-000000000000', instance_id, 'admin@taskflow.dev', crypt('TaskFlow2026!', gen_salt('bf', 10)), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Admin Prime"}', false, 'authenticated', 'authenticated')
    ON CONFLICT (id) DO UPDATE SET 
        encrypted_password = EXCLUDED.encrypted_password,
        aud = EXCLUDED.aud,
        role = EXCLUDED.role;
    
    -- Admin 2
    INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, role, aud)
    VALUES ('aaaaaaaa-0000-0000-0000-000000000001', instance_id, 'admin2@taskflow.dev', crypt('TaskFlow2026!', gen_salt('bf', 10)), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Admin Secundus"}', false, 'authenticated', 'authenticated')
    ON CONFLICT (id) DO UPDATE SET 
        encrypted_password = EXCLUDED.encrypted_password,
        aud = EXCLUDED.aud,
        role = EXCLUDED.role;

    -- Manager 1 (Alpha)
    INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, role, aud)
    VALUES ('bbbbbbbb-0000-0000-0000-000000000000', instance_id, 'manager@taskflow.dev', crypt('TaskFlow2026!', gen_salt('bf', 10)), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Manager Alpha One"}', false, 'authenticated', 'authenticated')
    ON CONFLICT (id) DO UPDATE SET 
        encrypted_password = EXCLUDED.encrypted_password,
        aud = EXCLUDED.aud,
        role = EXCLUDED.role;

    -- Manager 2 (Alpha)
    INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, role, aud)
    VALUES ('bbbbbbbb-0000-0000-0000-000000000001', instance_id, 'manager2@taskflow.dev', crypt('TaskFlow2026!', gen_salt('bf', 10)), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Manager Alpha Two"}', false, 'authenticated', 'authenticated')
    ON CONFLICT (id) DO UPDATE SET 
        encrypted_password = EXCLUDED.encrypted_password,
        aud = EXCLUDED.aud,
        role = EXCLUDED.role;

    -- Member 1 (Alpha)
    INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, role, aud)
    VALUES ('cccccccc-0000-0000-0000-000000000000', instance_id, 'member@taskflow.dev', crypt('TaskFlow2026!', gen_salt('bf', 10)), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Agent Zero"}', false, 'authenticated', 'authenticated')
    ON CONFLICT (id) DO UPDATE SET 
        encrypted_password = EXCLUDED.encrypted_password,
        aud = EXCLUDED.aud,
        role = EXCLUDED.role;

    -- Member 2 (Alpha)
    INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, role, aud)
    VALUES ('cccccccc-0000-0000-0000-000000000001', instance_id, 'member2@taskflow.dev', crypt('TaskFlow2026!', gen_salt('bf', 10)), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Agent One"}', false, 'authenticated', 'authenticated')
    ON CONFLICT (id) DO UPDATE SET 
        encrypted_password = EXCLUDED.encrypted_password,
        aud = EXCLUDED.aud,
        role = EXCLUDED.role;

    -- Member 3 (Alpha)
    INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, role, aud)
    VALUES ('cccccccc-0000-0000-0000-000000000002', instance_id, 'member3@taskflow.dev', crypt('TaskFlow2026!', gen_salt('bf', 10)), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Agent Two"}', false, 'authenticated', 'authenticated')
    ON CONFLICT (id) DO UPDATE SET 
        encrypted_password = EXCLUDED.encrypted_password,
        aud = EXCLUDED.aud,
        role = EXCLUDED.role;

    -- Team Bravo Member
    INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, role, aud)
    VALUES ('dddddddd-0000-0000-0000-000000000000', instance_id, 'bravo@taskflow.dev', crypt('TaskFlow2026!', gen_salt('bf', 10)), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Ghost Agent"}', false, 'authenticated', 'authenticated')
    ON CONFLICT (id) DO UPDATE SET 
        encrypted_password = EXCLUDED.encrypted_password,
        aud = EXCLUDED.aud,
        role = EXCLUDED.role;

    -- Update Roles and Teams in public.profiles (after trigger fires)
    UPDATE public.profiles SET role = 'admin', team_id = gen_ops WHERE email LIKE 'admin%taskflow.dev';
    UPDATE public.profiles SET role = 'manager', team_id = team_alpha WHERE email LIKE 'manager%taskflow.dev';
    UPDATE public.profiles SET role = 'member', team_id = team_alpha WHERE email IN ('member@taskflow.dev', 'member2@taskflow.dev', 'member3@taskflow.dev');
    UPDATE public.profiles SET role = 'member', team_id = team_bravo WHERE email = 'bravo@taskflow.dev';
END $$;

-- 5. UTILITY QUERIES (Copy-paste these individually as needed)
-- -----------------------------------------------------------

-- PROMOTE TO ADMIN:
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'your-email@example.com';

-- PROMOTE TO MANAGER:
-- UPDATE public.profiles SET role = 'manager' WHERE email = 'your-email@example.com';

-- ASSIGN TO TEAM ALPHA:
-- UPDATE public.profiles SET team_id = '11111111-1111-1111-1111-111111111111' WHERE email = 'your-email@example.com';
