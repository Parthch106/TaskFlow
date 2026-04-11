import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

async function inspectPolicies() {
    console.log('--- Inspecting RLS Policies for Profiles ---')
    const { data, error } = await supabase.rpc('get_policies', { table_name: 'profiles' })
    if (error) {
        // If RPC doesn't exist, we'll try a raw query via service role if possible, 
        // but easier to just check the pg_policies table.
        const { data: policies, error: pError } = await supabase.from('pg_policies').select('*').eq('tablename', 'profiles')
        // Actually, you can't usually select from pg_policies via standard supabase client easily if not exposed.
        // I'll try a manual test: Select all profiles with a member user vs service role.
        console.log('Fetching profiles with SERVICE ROLE...')
        const { data: allProfiles } = await supabase.from('profiles').select('id, email')
        console.log(`Service Role sees ${allProfiles?.length} profiles.`)
    }
}

inspectPolicies()
