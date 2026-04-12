import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

async function checkTable() {
  const supabase = createClient(supabaseUrl, supabaseServiceKey)
  
  console.log('Checking for ai_generations table...')
  const { data, error } = await supabase
    .from('ai_generations')
    .select('id')
    .limit(1)

  if (error) {
    console.error('Error fetching from ai_generations:', error.message)
    if (error.code === '42P01') {
      console.log('CONFIRMED: Table ai_generations does NOT exist.')
    }
  } else {
    console.log('Table ai_generations EXISTS.')
  }
}

checkTable()
