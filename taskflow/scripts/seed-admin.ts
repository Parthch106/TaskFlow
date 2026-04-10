import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing environment variables. Ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local')
  process.exit(1)
}

// Initialize Supabase Admin Client
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

const TEAMS = {
  ALPHA: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  BRAVO: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  GENERAL: '00000000-0000-0000-0000-000000000000'
}

const TEST_USERS = [
  { email: 'admin@taskflow.dev', name: 'Chief Admin', role: 'admin', teamId: TEAMS.GENERAL, id: '11111111-1111-1111-1111-111111111111' },
  { email: 'manager@taskflow.dev', name: 'Manager Alpha', role: 'manager', teamId: TEAMS.ALPHA, id: '22222222-2222-2222-2222-222222222222' },
  { email: 'manager-bravo@taskflow.dev', name: 'Manager Bravo', role: 'manager', teamId: TEAMS.BRAVO, id: '33333333-3333-3333-3333-333333333333' },
  { email: 'member-a1@taskflow.dev', name: 'Specialist A1', role: 'member', teamId: TEAMS.ALPHA, id: '44444444-4444-4444-4444-444444444444' },
  { email: 'member-a2@taskflow.dev', name: 'Specialist A2', role: 'member', teamId: TEAMS.ALPHA, id: '55555555-5555-5555-5555-555555555555' },
  { email: 'member-b1@taskflow.dev', name: 'Analyst B1', role: 'member', teamId: TEAMS.BRAVO, id: '66666666-6666-6666-6666-666666666666' },
  { email: 'member-b2@taskflow.dev', name: 'Analyst B2', role: 'member', teamId: TEAMS.BRAVO, id: '77777777-7777-7777-7777-777777777777' },
  { email: 'gm@taskflow.dev', name: 'General Manager', role: 'manager', teamId: TEAMS.GENERAL, id: '88888888-8888-8888-8888-888888888888' },
]

async function seed() {
  console.log('🚀 Starting Admin API Seeding...')

  // 1. Ensure Teams exist
  console.log('📦 Ensuring teams exist...')
  for (const [key, id] of Object.entries(TEAMS)) {
    const { error } = await supabase.from('teams').upsert(
      { id, name: `Team ${key.toLowerCase().charAt(0).toUpperCase() + key.toLowerCase().slice(1)}` },
      { onConflict: 'id' }
    )
    if (error) console.warn(`   - Warning: Could not upsert team ${key}:`, error.message)
  }

  // 2. Process Users
  for (const user of TEST_USERS) {
    console.log(`👤 Processing ${user.email}...`)

    // A. Total Purge: Delete by email to ensure no internal remnants
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers()
    const existingUser = users?.find(u => u.email === user.email)

    if (existingUser) {
      console.log(`   - Found existing user (${existingUser.id}), performing full purge...`)
      const { error: delError } = await supabase.auth.admin.deleteUser(existingUser.id)
      if (delError) console.warn(`     - Warning during deletion: ${delError.message}`)
    }

    // B. Create User via Admin API (Rosetta Style)
    // We provide the ID to keep our multi-team DB stable
    const { data: { user: newUser }, error: createError } = await supabase.auth.admin.createUser({
      id: user.id,
      email: user.email,
      password: 'TaskFlow2026!',
      email_confirm: true,
      user_metadata: {
        full_name: user.name,
        sub: user.id // Mirroring the internal Rosetta sub
      },
      app_metadata: {
        provider: 'email',
        providers: ['email']
      }
    })

    if (createError) {
      console.error(`   - ❌ Error creating user ${user.email}:`, createError.message)
      continue
    }

    if (newUser) {
      console.log(`   - ✅ User created: ${newUser.id}`)

      // C. Upsert Profile
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: newUser.id,
          email: user.email,
          full_name: user.name,
          role: user.role,
          team_id: user.teamId
        }, { onConflict: 'id' })

      if (profileError) {
        console.error(`   - ❌ Error upserting profile for ${user.email}:`, profileError.message)
      } else {
        console.log(`   - ✅ Profile synced.`)
      }
    }
  }

  console.log('✨ Seeding complete!')
}

seed().catch(err => {
  console.error('Fatal seeding error:', err)
  process.exit(1)
})
