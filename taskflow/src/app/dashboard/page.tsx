'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  LayoutDashboard, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  ChevronRight, 
  Target, 
  Zap, 
  Plus,
  ArrowUpRight,
  Users,
  ShieldCheck,
  ShieldAlert,
  Shield
} from 'lucide-react'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
}

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 }
}

import { useDashboard } from '@/components/dashboard/DashboardProvider'

export default function DashboardPage() {
  const { user } = useDashboard()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function fetchData() {
      if (!user) return

      // Get user profile first for team context
      const { data: profile } = await supabase
        .from('profiles')
        .select('team_id, team:teams(name)')
        .eq('id', user.id)
        .single()

      const myTeamId = profile?.team_id

      const [
        { count: projectCount },
        { count: taskCount },
        { data: recentTasks },
        { data: projects },
        { data: teamMembers }
      ] = await Promise.all([
        supabase.from('projects').select('*', { count: 'exact', head: true }),
        supabase.from('tasks').select('*', { count: 'exact', head: true }).in('status', ['todo', 'in_progress']),
        supabase.from('tasks').select('*, project:projects(name)').order('created_at', { ascending: false }).limit(5),
        supabase.from('projects').select('id, name, color').order('created_at', { ascending: false }).limit(3),
        supabase.from('profiles')
          .select('id, full_name, role, email')
          .eq('team_id', myTeamId)
          .order('role', { ascending: true })
          .limit(6)
      ])

      setData({ 
        projectCount, 
        taskCount, 
        recentTasks, 
        projects, 
        user, 
        teamMembers,
        teamName: (profile as any)?.team?.name 

      })
      setLoading(false)
    }
    fetchData()
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground animate-pulse">Syncing Mission Data...</p>
      </div>
    </div>
  )

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="w-full space-y-12"
    >
      {/* Header Section */}
      <motion.div variants={item} className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter mb-2">
            MISSION <span className="text-primary italic">CONTROL</span>
          </h1>
          <p className="text-muted-foreground font-medium italic">Welcome back, Agent {data.user?.email?.split('@')[0]}. System status: <span className="text-emerald-500 font-bold uppercase tracking-widest text-[10px]">Optimal</span></p>
        </div>
        <div className="flex items-center gap-3">
           <Link href="/dashboard/tasks" className="flex items-center gap-2 px-6 py-3 bg-muted/50 border border-border rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-muted transition-all">
              Launch Task <Plus className="w-3 h-3" />
           </Link>
           <Link href="/dashboard/ai-assistant" className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-primary/20">
              AI Command <Zap className="w-3 h-3 fill-current" />
           </Link>
        </div>
      </motion.div>

      {/* Stats Pulse */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div variants={item} className="p-8 bg-card border border-border shadow-sm rounded-[2.5rem] hover:border-primary/50 transition-all group relative overflow-hidden">
          <div className="relative z-10">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
               <Target className="w-6 h-6" />
            </div>
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1">Strategic Targets</h3>
            <p className="text-4xl font-black tracking-tight">{data.projectCount || 0}</p>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
        </motion.div>
        
        <motion.div variants={item} className="p-8 bg-card border border-border shadow-sm rounded-[2.5rem] hover:border-amber-500/50 transition-all group relative overflow-hidden">
          <div className="relative z-10">
            <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 mb-6 group-hover:scale-110 transition-transform">
               <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1">Active Operations</h3>
            <p className="text-4xl font-black tracking-tight">{data.taskCount || 0}</p>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
        </motion.div>

        <motion.div variants={item} className="md:col-span-2 p-8 bg-foreground text-background shadow-2xl rounded-[2.5rem] group relative overflow-hidden">
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div>
              <div className="flex items-center gap-2 mb-6">
                 <div className="h-2 w-2 rounded-full bg-primary animate-ping" />
                 <h3 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">AI Intelligence Core</h3>
              </div>
              <p className="text-2xl font-black leading-tight max-w-xs">
                Deploy tactical plans with AI-driven <span className="text-primary italic">Orchestration.</span>
              </p>
            </div>
            <Link href="/dashboard/ai-assistant" className="mt-8 inline-flex items-center gap-2 font-black text-xs uppercase tracking-widest hover:gap-3 transition-all">
              Initialize Deployment <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <Sparkles className="absolute -right-8 -bottom-8 w-48 h-48 opacity-10 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-1000" />
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Activity Stream */}
        <motion.div variants={item} className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-black tracking-tight flex items-center gap-3">
               TACTICAL <span className="text-muted-foreground italic font-bold">FEED</span>
            </h2>
            <Link href="/dashboard/tasks" className="text-[10px] font-black text-primary px-4 py-1.5 rounded-full bg-primary/10 hover:bg-primary/20 transition-all uppercase tracking-widest">
              Review All
            </Link>
          </div>
          
          <div className="bg-card/30 backdrop-blur-md border border-border rounded-[2.5rem] overflow-hidden shadow-sm">
            {data.recentTasks && data.recentTasks.length > 0 ? (
              <div className="divide-y divide-border/50">
                {data.recentTasks.map((task: any) => (
                  <div key={task.id} className="p-6 flex items-center justify-between hover:bg-muted/50 transition-all cursor-pointer group">
                    <div className="flex items-center gap-6">
                      <div className="h-12 w-12 rounded-2xl bg-muted border border-border flex items-center justify-center group-hover:bg-background group-hover:border-primary/30 group-hover:scale-110 transition-all duration-300 shadow-inner">
                         <CheckCircle2 className={`w-5 h-5 ${task.status === 'done' ? 'text-emerald-500' : 'text-muted-foreground'}`} />
                      </div>
                      <div>
                        <p className="text-sm font-black truncate max-w-[200px] sm:max-w-md group-hover:text-primary transition-colors">{task.title}</p>
                        <p className="text-[10px] font-bold text-muted-foreground flex items-center gap-2 mt-1 uppercase tracking-tight">
                          <span className="text-primary/70">{task.project?.name || 'Isolated Op'}</span>
                          <span className="opacity-30">•</span>
                          <span className="italic">{task.status.replace('_', ' ')}</span>
                        </p>
                      </div>
                    </div>
                    <div className={`text-[9px] px-3 py-1.5 rounded-xl uppercase tracking-widest font-black border transition-all ${
                      task.priority === 'urgent' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                      task.priority === 'high' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                      'bg-muted text-muted-foreground border-border'
                    }`}>
                      {task.priority}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-20 text-center text-muted-foreground flex flex-col items-center gap-4">
                <div className="h-16 w-16 rounded-[2rem] bg-muted/50 border border-border flex items-center justify-center">
                   <LayoutDashboard className="w-8 h-8 opacity-20" />
                </div>
                <p className="font-bold italic text-sm">Strategic activity log is currently offline.</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Quick Targets */}
        <motion.div variants={item} className="space-y-6">
           <div className="px-2">
             <h2 className="text-xl font-black tracking-tight">MISSION <span className="text-muted-foreground italic font-bold">TARGETS</span></h2>
           </div>
           
           <div className="space-y-4">
             {data.projects && data.projects.length > 0 ? data.projects.map((p: any) => (
               <Link 
                 key={p.id} 
                 href={`/dashboard/projects?id=${p.id}`}
                 className="block p-6 bg-card border border-border rounded-[2rem] hover:border-primary/50 transition-all group overflow-hidden relative shadow-sm"
               >
                 <div className="relative z-10">
                   <div className="flex items-center gap-3 mb-3">
                     <div className="h-6 w-1.5 rounded-full" style={{ backgroundColor: p.color }} />
                     <h3 className="font-black text-sm uppercase tracking-tight group-hover:text-primary transition-colors">{p.name}</h3>
                   </div>
                   <div className="flex items-center justify-between text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                     <span>Deployment Ready</span>
                     <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                   </div>
                 </div>
                 <div 
                   className="absolute inset-0 opacity-0 group-hover:opacity-[0.03] transition-opacity" 
                   style={{ backgroundColor: p.color }} 
                 />
               </Link>
             )) : (
               <div className="p-10 border border-dashed border-border rounded-[2rem] text-center">
                 <p className="text-xs font-bold text-muted-foreground italic">No missions established.</p>
               </div>
             )}
             
             <Link 
               href="/dashboard/projects" 
               className="flex items-center justify-center p-4 rounded-2xl border border-dashed border-border text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-muted/50 transition-all"
             >
               Explore All Targets
             </Link>
           </div>
        </motion.div>

        {/* Squad Roster */}
        <motion.div variants={item} className="space-y-6">
           <div className="px-2 flex items-center justify-between">
             <h2 className="text-xl font-black tracking-tight">ACTIVE <span className="text-muted-foreground italic font-bold">SQUAD</span></h2>
             <span className="text-[9px] font-black bg-primary/10 text-primary px-2 py-0.5 rounded uppercase tracking-tighter">{data.teamName || 'Ops'}</span>
           </div>
           
           <div className="bg-card/30 backdrop-blur-md border border-border rounded-[2.5rem] p-4 space-y-3">
             {data.teamMembers && data.teamMembers.length > 0 ? (
               data.teamMembers.map((member: any) => (
                 <div key={member.id} className="flex items-center justify-between p-3 rounded-2xl hover:bg-muted/50 transition-all group">
                   <div className="flex items-center gap-3">
                     <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary/20 to-transparent border border-border flex items-center justify-center text-xs font-black text-primary">
                       {member.full_name?.charAt(0) || 'M'}
                     </div>
                     <div>
                       <p className="text-xs font-black group-hover:text-primary transition-colors">{member.full_name || member.email?.split('@')[0]}</p>
                       <div className="flex items-center gap-1 mt-0.5">
                         {member.role === 'admin' ? (
                           <ShieldAlert className="w-2.5 h-2.5 text-red-500" />
                         ) : member.role === 'manager' ? (
                           <ShieldCheck className="w-2.5 h-2.5 text-amber-500" />
                         ) : (
                           <Shield className="w-2.5 h-2.5 text-blue-500" />
                         )}
                         <span className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground/60">{member.role}</span>
                       </div>
                     </div>
                   </div>
                   <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                 </div>
               ))
             ) : (
               <div className="py-10 text-center">
                 <p className="text-[10px] font-bold text-muted-foreground italic">No squad members identified.</p>
               </div>
             )}
             
             <Link 
               href="/dashboard/team" 
               className="flex items-center justify-center p-3 mt-2 rounded-xl bg-muted/30 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:bg-muted/50 transition-all"
             >
               View Personnel Files
             </Link>
           </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
