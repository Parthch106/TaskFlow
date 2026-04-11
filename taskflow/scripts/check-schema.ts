import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkSchema() {
    console.log('--- Checking Profiles Schema ---')
    // We try to update a non-existent ID to see if the columns are accepted
    const id = '00000000-0000-0000-0000-000000000000'
    const { error } = await supabase
        .from('profiles')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', id)
    
    if (error) {
        console.error('Schema Error Detected:', error.message)
        if (error.message.includes('column')) {
            console.log('Confirmed: column "updated_at" is MISSING or cache is stale.')
        }
    } else {
        console.log('Success: "updated_at" column is recognized by the database!')
    }
}

checkSchema()
