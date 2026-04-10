import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function debugPost() {
  console.log('Testing GET /api/feedback...')
  const { data: getData, error: getError } = await supabase.from('feedback').select('*').limit(1)
  if (getError) {
    console.error('GET Error Code:', getError.code)
    console.error('GET Error Message:', getError.message)
  } else {
    console.log('GET Success: feedback table accessible.')
  }

  console.log('\nTesting Validation (POST-like data)...')
  const testData = {
    recipient_id: '', // Invalid UUID
    feedback_type: 'WEEKLY',
    rating: 5,
    comments: 'Test comment'
  }
  
  // This just tests if the DB accepts it if RLS is bypassed (Service Role)
  // But our goal is to check what PostgREST/Zod think.
  // Actually, I'll just check if the profile exists for the user.
}

debugPost()
