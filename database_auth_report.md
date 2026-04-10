# Technical Report: Database Auth & Schema Recovery Post-Mortem

This report analyzes the persistent 500 "unexpected failure" and "Schema Query" errors encountered during the TaskFlow database restoration and explains why the **Supabase Admin API** eventually resolved the conflicts.

## 1. The Failure of Manual SQL Seeding
Manual SQL `INSERT` statements into `auth.users` are inherently fragile because the Supabase Auth system (GoTrue) relies on an intricate set of relationships across multiple internal schemas (`auth`, `public`, and `extensions`).

### A. Identity Mismatch (The Linker Error)
For a user to log in via email, they must have a record in both `auth.users` and `auth.identities`. 
- **The Error**: In our manual attempts, we were often linking the identity using the wrong primary key pattern. 
- **The Impact**: When the Auth server tried to verify the login, it encountered a "Foreign Key Orphan." Instead of a clean 401 (Unauthorized), the database engine crashed with a 500 error because it couldn't resolve the join.

### B. Metadata Malformation
Supabase expects `raw_app_meta_data` and `raw_user_meta_data` to be strictly formatted JSONB objects.
- **The Error**: Standard SQL inserts often omitted fields like `provider: "email"` or the internal `sub` GUID.
- **The Impact**: Middleware and session verification look for these specific keys. Their absence triggered "Schema Query" errors because the application code (and the Auth proxy) expected data structures that didn't exist in the database rows.

---

## 2. The "Database Error Checking Email" 
This was the most persistent error (500) and occurred even after the manual identity fix.

### A. Trigger Recursion (The Race Condition)
We had a custom trigger `on_auth_user_created` in the `public` schema.
- **The Error**: When a user was inserted into `auth.users`, the trigger immediately tried to insert into `public.profiles`. If that profile already existed (as an orphan) or if the `profiles` table had Row Level Security (RLS) policies that used `auth.uid()`, a circular dependency was created.
- **The Impact**: The database engine reached a recursion limit or a constraint violation that the Auth server reported as a generic "unexpected failure."

### B. Orphaned Row Poisoning
Because of previous `CASCADE` failures, we had rows in `public.profiles` that pointed to non-existent `auth.users`.
- **The Error**: When trying to re-create `admin@taskflow.dev`, the Auth system checked for the email availability. Even if `auth.users` was empty, the presence of the email in the linked `public.profiles` table (via our custom triggers/checks) caused the Postgres engine to throw an internal error.

---

## 3. Why the Admin API (Secret Key) Succeeded
Transitioning to the **Supabase Admin API** (`auth.admin.createUser`) resolved these issues by shifting the responsibility from our manual SQL to the official Supabase internal hooks.

### A. Atomic Enrollment
The Admin API does not just insert a row; it performs an **enrollment workflow**. It automatically:
1. Generates the correct `instance_id`.
2. Hashes the password using the project's specific salt/pepper.
3. Formats the `raw_app_meta_data` to match project standards.
4. **Links the Identity row correctly** using internal system GUIDs.

### B. Transactional Safety
When we used the Admin API in our `seed-admin.ts` script, the operation was handled as a single transaction. By adding a manual profile upsert *after* the user creation (and disabling the automatic trigger), we eliminated the race conditions and the recursive RLS crashes.

---

## 4. Final Solution: The Nuclear Reset
The final piece of the puzzle was the `nuclear_reset.sql`. By dropping the `public` schema and purging the `auth` ghosts, we cleared the "poisoned" indexes and orphaned records. This allowed the Admin API to start with a truly clean slate, ensuring that every internal Postgres constraint was satisfied.

> [!IMPORTANT]
> **Key Takeaway**: For local development and seeding, always prioritize the **Admin API** over raw SQL `INSERT` statements for the `auth` schema. Manual SQL should only be used for the `public` schema (your business data).
