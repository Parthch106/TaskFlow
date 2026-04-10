import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY! // Use service key to bypass RLS for debugging

async function run() {
  const supabase = createClient(supabaseUrl, supabaseKey)
  
  const { data: tasks, error } = await supabase
    .from('tasks')
    .select('*, project:projects(name), assignee:profiles!tasks_assignee_id_fkey(id,full_name,avatar_url)')
    .order('created_at', { ascending: false })
    .limit(3)
    
  if (error) {
    console.error('Error:', error)
  } else {
    for (const task of tasks) {
      console.log(`Task: ${task.title}`)
      console.log(`  status: ${task.status}`)
      console.log(`  assignee_id: ${task.assignee_id}`)
      console.log(`  assignee_id type: ${typeof task.assignee_id}`)
      console.log(`  eval (!task.assignee_id): ${!task.assignee_id}`)
    }
  }
}

run()
