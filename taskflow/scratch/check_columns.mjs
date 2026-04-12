import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

async function checkColumns() {
  const supabase = createClient(supabaseUrl, supabaseServiceKey)
  
  console.log('Querying table info for ai_generations...')
  const { data, error } = await supabase.rpc('inspect_table', { table_name: 'ai_generations' })

  if (error) {
    // If RPC doesn't exist, try a raw select of 0 rows to check column existence
    const { data: cols, error: colError } = await supabase
      .from('ai_generations')
      .select('*')
      .limit(0)
    
    if (colError) {
      console.error('Error fetching columns:', colError.message)
    } else {
      console.log('Columns found:', Object.keys(cols?.[0] || {}))
    }
  } else {
    console.log('Table Info:', data)
  }
}

checkColumns()
