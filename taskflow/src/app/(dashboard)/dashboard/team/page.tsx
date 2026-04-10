import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Users, Mail, Shield, ShieldAlert, ShieldCheck } from 'lucide-react'

export default async function TeamPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    redirect('/dashboard')
  }

  const { data: team } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  const getRoleBadge = (role: string) => {
    switch(role) {
      case 'admin': return <div className="flex items-center gap-1.5 px-2.5 py-1 bg-red-500/10 text-red-500 border border-red-500/20 rounded-lg text-[10px] font-black uppercase tracking-widest"><ShieldAlert className="w-3 h-3" /> Admin</div>
      case 'manager': return <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-lg text-[10px] font-black uppercase tracking-widest"><ShieldCheck className="w-3 h-3" /> Manager</div>
      default: return <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-500/10 text-blue-500 border border-blue-500/20 rounded-lg text-[10px] font-black uppercase tracking-widest"><Shield className="w-3 h-3" /> Member</div>
    }
  }

  return (
    <div className="w-full space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 text-primary">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tighter text-foreground">Personnel</h1>
            <p className="text-muted-foreground font-medium">Manage deployment clearance and user roles.</p>
          </div>
        </div>
      </div>

      <div className="bg-card/30 backdrop-blur-md border border-border shadow-2xl rounded-[2.5rem] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/50">
                <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Member</th>
                <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Clearance Level</th>
                <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Tactical Email</th>
                <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Joined Ops</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {team?.map((member, index) => (
                <tr 
                  key={member.id} 
                  className="hover:bg-muted/30 transition-colors group opacity-0 animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-forwards"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-transparent border border-border flex items-center justify-center text-primary font-black uppercase text-xs">
                        {member.full_name?.charAt(0) || 'M'}
                      </div>
                      <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                        {member.full_name || 'Incognito Member'}
                      </span>
                    </div>
                  </td>

                  <td className="px-8 py-5">
                    {getRoleBadge(member.role)}
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
                      <Mail className="w-3.5 h-3.5 opacity-50" />
                      {member.email}
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <span className="text-xs text-muted-foreground font-mono opacity-70">
                      {new Date(member.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
