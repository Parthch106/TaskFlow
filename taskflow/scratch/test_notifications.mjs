import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function testNotification() {
  console.log('Testing notification insertion with Service Role...')
  
  // Get a user to send notification to
  const { data: profiles, error: pError } = await supabase.from('profiles').select('id, email').limit(1)
  
  if (pError) {
    console.error('Error fetching profiles:', pError)
    return
  }

  if (!profiles || profiles.length === 0) {
    console.error('No profiles found in the database. Please ensure you have seeded the database or signed up at least one user.')
    return
  }
  
  const testUser = profiles[0]
  console.log(`Sending test notification to: ${testUser.id} (${testUser.email || 'No Email'})`)
  
  const { data, error } = await supabase
    .from('notifications')
    .insert({
      user_id: testUser.id,
      type: 'SYSTEM_UPDATE',
      title: 'Verification Signal',
      description: 'The notification system has been successfully deployed and verified.',
      link: '/dashboard'
    })
    .select()
    .single()
    
  if (error) {
    console.error('Failed to insert notification:', error)
  } else {
    console.log('Notification inserted successfully:', data)
  }
}

testNotification()
