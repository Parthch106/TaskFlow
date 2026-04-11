import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Users, Mail, Shield, ShieldAlert, ShieldCheck } from 'lucide-react'
import * as motion from 'framer-motion/client'

export default async function TeamPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Fetch profiles and teams (global visibility)
  const [{ data: team }, { data: allTeams }] = await Promise.all([
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase.from('teams').select('*')
  ])

  const getRoleBadge = (role: string) => {
    switch(role) {
      case 'admin': return <div className="flex items-center gap-1.5 px-2.5 py-1 bg-red-500/10 text-red-500 border border-red-500/20 rounded-lg text-[10px] font-black uppercase tracking-widest"><ShieldAlert className="w-3 h-3" /> Admin</div>
      case 'manager': return <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-lg text-[10px] font-black uppercase tracking-widest"><ShieldCheck className="w-3 h-3" /> Manager</div>
      default: return <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-500/10 text-blue-500 border border-blue-500/20 rounded-lg text-[10px] font-black uppercase tracking-widest"><Shield className="w-3 h-3" /> Member</div>
    }
  }

  const getTeamName = (teamId: string | null) => {
    if (!teamId) return 'Freelance Agent'
    const team = allTeams?.find(t => t.id === teamId)
    return team?.name || 'Unknown Squad'
  }

  return (
    <div className="w-full space-y-8 pb-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 text-primary">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tighter text-foreground">Personnel Directory</h1>
            <p className="text-muted-foreground font-medium">Global mission planning and deployment roster.</p>
          </div>
        </div>
      </div>

      <div className="bg-card/30 backdrop-blur-md border border-border shadow-2xl rounded-[2.5rem] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border/50">
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Tactical Agent</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Assigned Squad</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Clearance Level</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50 text-right">Joined Ops</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {team && team.length > 0 ? (
                team.map((member, index) => (
                  <motion.tr 
                    key={member.id} 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.3 }}
                    className="hover:bg-muted/30 transition-colors group"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-transparent border border-border flex items-center justify-center text-primary font-black uppercase text-sm overflow-hidden shadow-inner">
                          {member.avatar_url ? (
                            <img src={member.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                          ) : (
                            member.full_name?.charAt(0) || 'M'
                          )}
                        </div>
                        <div>
                          <span className="block text-sm font-black text-foreground group-hover:text-primary transition-colors tracking-tight">
                            {member.full_name || 'Incognito Member'}
                          </span>
                          <span className="text-[10px] text-muted-foreground font-medium opacity-60">
                            {member.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                         <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                         <span className="text-xs font-black uppercase tracking-widest text-foreground/80">
                           {getTeamName(member.team_id)}
                         </span>
                      </div>
                    </td>

                    <td className="px-8 py-6">
                      {getRoleBadge(member.role)}
                    </td>

                    <td className="px-8 py-6 text-right">
                      <span className="text-xs text-muted-foreground font-mono opacity-70">
                        {new Date(member.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-3 opacity-40">
                      <Users className="w-10 h-10" />
                      <p className="text-sm font-bold italic tracking-tight">No personnel detected in current sector.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
