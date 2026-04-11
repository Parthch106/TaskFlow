import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing environment variables. Ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local')
  process.exit(1)
}

// Initialize Supabase Admin Client
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function diagnose() {
  console.log('🚀 Initializing Strategic Archive Diagnostic...')

  // 1. Check if table exists
  console.log('🔍 Probing ai_generations table...')
  const { error: tableError } = await supabase
    .from('ai_generations')
    .select('id')
    .limit(1)

  if (tableError) {
    if (tableError.code === '42P01') {
      console.log('❌ TACTICAL FAILURE: Table "ai_generations" does not exist in the public schema.')
      console.log('\n--- ACTION REQUIRED: MANUAL SQL DEPLOYMENT ---')
      console.log('The Supabase Client cannot perform DDL (table creation) operations.')
      console.log('Please execute the following SQL in your Supabase Dashboard SQL Editor to resolve the 500 interference:\n')
      console.log(`
DROP TABLE IF EXISTS public.ai_generations CASCADE;

CREATE TABLE public.ai_generations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) NOT NULL,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    prompt TEXT NOT NULL,
    report TEXT,
    metrics JSONB,
    tasks JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT ai_generations_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

ALTER TABLE public.ai_generations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own AI generations" ON public.ai_generations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own AI generations" ON public.ai_generations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own AI generations" ON public.ai_generations FOR DELETE USING (auth.uid() = user_id);

NOTIFY pgrst, 'reload-schema';
      `)
    } else {
      console.error('❌ Unexpected Error:', tableError.message)
    }
  } else {
    console.log('✅ Operational Success: Table "ai_generations" is detected and accessible.')
    console.log('If you are still seeing 500 errors, the issue may be cached RLS policies.')
    console.log('Try running the "NOTIFY pgrst, \'reload-schema\';" command in the SQL Editor.')
  }
}

diagnose().catch(err => {
  console.error('Fatal diagnostic failure:', err)
  process.exit(1)
})
