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
  
  console.log('Logged in as:', authData.user.id)
  
  const taskId = '52b610c7-4e4d-4aa2-a422-9d66a2c5bc51'
  
  // Try to update task
  const { data: updateData, error: updateError } = await supabase
    .from('tasks')
    .update({ 
      status: 'in_progress', 
      assignee_id: authData.user.id,
      due_date: '2026-04-13'
    })
    .eq('id', taskId)
    .select()

    
  console.log('\n--- Update Task Data ---')
  console.log(updateData)
  if (updateError) {
     console.log('Update Error:', updateError)
  }
}

run()
