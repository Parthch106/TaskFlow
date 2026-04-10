-- RECONCILE SCHEMA - Final Recovery
-- Run this in your Supabase SQL Editor to resolve "Database error querying schema"

-- 1. Fix Search Paths for core roles
-- This ensures these roles automatically look in public, auth, and extensions
ALTER ROLE authenticator SET search_path TO public, auth, extensions;
ALTER ROLE anon SET search_path TO public, auth, extensions;
ALTER ROLE authenticated SET search_path TO public, auth, extensions;

-- 2. Restore Global Grants
-- Ensure standard roles can use the public schema
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;

-- 3. Specific permissions for Auth schema access
-- GoTrue often needs the authenticator role to have specific permissions on auth
GRANT USAGE ON SCHEMA auth TO postgres, anon, authenticated, service_role;
GRANT SELECT ON ALL TABLES IN SCHEMA auth TO postgres, anon, authenticated, service_role;

-- 4. Definitive Cache Purge
NOTIFY pgrst, 'reload-schema';
