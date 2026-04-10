import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY! // Bypass RLS to see truth

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { autoRefreshToken: false, persistSession: false }
})

async function run() {
  const taskId = '52b610c7-4e4d-4aa2-a422-9d66a2c5bc51'
  
  // Get raw task data
  const { data, error } = await supabase.from('tasks').select('*').eq('id', taskId).single()
  console.log('--- Raw Task Data ---')
  console.log(data)
  console.log('Error:', error)
  
  // Try the specific select with the join
  const { data: joinData, error: joinError } = await supabase
    .from('tasks')
    .select('*, assignee:profiles!tasks_assignee_id_fkey(id,full_name)')
    .eq('id', taskId)
    .single()
    
  console.log('\n--- Join Task Data ---')
  console.log(joinData)
  console.log('Join Error:', joinError)
}

run()
