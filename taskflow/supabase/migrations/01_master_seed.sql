-- MASTER REBOOT 01 - High-Precision CTE Seed
-- Run this SECOND after 00_master_reboot.sql

BEGIN;

-- 1. CLEANUP (Wipe existing broken users if they exist)
DELETE FROM auth.identities WHERE identity_data->>'email' LIKE '%@taskflow.dev';
DELETE FROM auth.users WHERE email LIKE '%@taskflow.dev';
DELETE FROM public.profiles WHERE email LIKE '%@taskflow.dev';

-- 2. CREATE TEAMS
INSERT INTO public.teams (id, name) VALUES 
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Team Alpha (Special Ops)'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Team Bravo (Intelligence)'),
  ('00000000-0000-0000-0000-000000000000', 'General Operations')
ON CONFLICT DO NOTHING;

-- 3. HIGH-PRECISION SEEDING CTE
WITH user_data AS (
  SELECT
    id, email, full_name, role, team_id,
    '00000000-0000-0000-0000-000000000000'::uuid AS instance_id,
    'authenticated'::text AS aud,
    'authenticated'::text AS auth_role,
    crypt('TaskFlow2026!', gen_salt('bf', 10)) AS encrypted_password,
    now() AS email_confirmed_at,
    '{"provider":"email","providers":["email"]}'::jsonb AS raw_app_meta_data
  FROM (
    VALUES 
      ('11111111-1111-1111-1111-111111111111'::uuid, 'admin@taskflow.dev', 'Chief Admin', 'admin', '00000000-0000-0000-0000-000000000000'::uuid),
      ('22222222-2222-2222-2222-222222222222'::uuid, 'manager@taskflow.dev', 'Manager Alpha', 'manager', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid),
      ('33333333-3333-3333-3333-333333333333'::uuid, 'manager-bravo@taskflow.dev', 'Manager Bravo', 'manager', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'::uuid),
      ('44444444-4444-4444-4444-444444444444'::uuid, 'member-a1@taskflow.dev', 'Specialist A1', 'member', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid),
      ('55555555-5555-5555-5555-555555555555'::uuid, 'member-a2@taskflow.dev', 'Specialist A2', 'member', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid),
      ('66666666-6666-6666-6666-666666666666'::uuid, 'member-b1@taskflow.dev', 'Analyst B1', 'member', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'::uuid),
      ('77777777-7777-7777-7777-777777777777'::uuid, 'member-b2@taskflow.dev', 'Analyst B2', 'member', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'::uuid),
      ('88888888-8888-8888-8888-888888888888'::uuid, 'gm@taskflow.dev', 'General Manager', 'manager', '00000000-0000-0000-0000-000000000000'::uuid)
  ) AS t(id, email, full_name, role, team_id)
),
inserted_users AS (
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, 
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  SELECT 
    id, instance_id, aud, auth_role, email, encrypted_password, email_confirmed_at, 
    raw_app_meta_data, 
    jsonb_build_object('sub', id, 'email', email, 'full_name', full_name, 'email_verified', true, 'phone_verified', false),
    now(), now()
  FROM user_data
  RETURNING id, email
),
inserted_identities AS (
  INSERT INTO auth.identities (
    id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at, provider_id
  )
  SELECT 
    id, id, jsonb_build_object('sub', id, 'email', email), 'email', now(), now(), now(), id
  FROM inserted_users
)
INSERT INTO public.profiles (id, email, full_name, role, team_id)
SELECT ud.id, ud.email, ud.full_name, ud.role, ud.team_id
FROM user_data ud;

COMMIT;

-- Force definitive cache refresh
NOTIFY pgrst, 'reload-schema';
