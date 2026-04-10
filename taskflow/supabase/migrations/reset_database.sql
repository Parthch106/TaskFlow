-- RESET DATABASE - High-Level Wipe
-- WARNING: This will PERMANENTLY DELETE all tables and data in the public schema.

-- 1. Wipe the Public Schema entirely
DROP SCHEMA public CASCADE;

-- 2. Re-create the Blank Public Schema
CREATE SCHEMA public;

-- 3. Restore Standard Permissions
-- This ensures Supabase and your users can interact with the new schema.
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO anon;
GRANT ALL ON SCHEMA public TO authenticated;
GRANT ALL ON SCHEMA public TO service_role;

-- 4. Force definitive cache refresh
NOTIFY pgrst, 'reload-schema';
