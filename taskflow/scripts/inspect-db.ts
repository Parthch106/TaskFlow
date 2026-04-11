import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY! // Use service role to bypass RLS for inspection

const supabase = createClient(supabaseUrl, supabaseKey)

async function inspectProfiles() {
    console.log('--- Inspecting Profiles ---')
    const { data: profiles, error } = await supabase.from('profiles').select('*')
    if (error) {
        console.error('Error fetching profiles:', error)
        return
    }
    console.log(`Found ${profiles.length} profiles:`)
    console.table(profiles.map(p => ({
        id: p.id,
        email: p.email,
        full_name: p.full_name,
        role: p.role,
        team_id: p.team_id
    })))
    
    console.log('--- Inspecting Teams ---')
    const { data: teams, error: teamError } = await supabase.from('teams').select('*')
    if (teamError) {
        console.error('Error fetching teams:', teamError)
        return
    }
    console.log(`Found ${teams.length} teams:`)
    console.table(teams)
}

inspectProfiles()
