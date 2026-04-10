import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY! // Bypass RLS

async function run() {
  const supabase = createClient(supabaseUrl, supabaseKey)
  
  console.log('Unassigning tasks from Chief Admin...')
  
  // Find tasks assigned to Admin in todo state
  const { data: tasks, error: fetchErr } = await supabase
    .from('tasks')
    .select('id, title')
    .eq('assignee_id', '11111111-1111-1111-1111-111111111111')
    .eq('status', 'todo')
    
  if (fetchErr) {
    console.error('Fetch error:', fetchErr)
    return
  }
  
  console.log(`Found ${tasks.length} tasks to unassign.`)
  
  // Unassign them
  const { error: updateErr } = await supabase
    .from('tasks')
    .update({ assignee_id: null })
    .eq('assignee_id', '11111111-1111-1111-1111-111111111111')
    .eq('status', 'todo')
    
  if (updateErr) {
    console.error('Update error:', updateErr)
  } else {
    console.log('Successfully reverted tasks to Unassigned state!')
  }
}

run()
