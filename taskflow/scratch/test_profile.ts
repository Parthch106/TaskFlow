import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! // Use ANON key to test RLS

async function run() {
  const supabase = createClient(supabaseUrl, supabaseKey)
  
  // Login as member-a1
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: 'member-a1@taskflow.dev',
    password: 'TaskFlow2026!'
  })
  
  if (authError) {
    console.error('Auth Error:', authError.message)
    return
  }
  
  // We can't call get_my_team directly since it's not exposed via RPC by default,
  // but let's query the profiles table to see what RLS gives us for this user.
  const { data: profileData } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authData.user.id)
    .single()
    
  console.log('Profile Data (Team ID):', profileData)
}

run()
