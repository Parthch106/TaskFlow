'use client'

import { useEffect, useState } from 'react'
import { Sparkles, Loader2, ArrowRight, Check, Folder, AlertCircle, Users } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'

export function AIAssistant() {
  const [prompt, setPrompt] = useState('')
  const [tasks, setTasks] = useState<any[]>([])
  const [projects, setProjects] = useState<any[]>([])
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  const [selectedProjectId, setSelectedProjectId] = useState<string>('')
  const [selectedAssigneeId, setSelectedAssigneeId] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [importing, setImporting] = useState(false)
  const [imported, setImported] = useState(false)
  const [error, setError] = useState('')
  
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    async function fetchProjects() {
      const { data } = await supabase.from('projects').select('id, name').order('name')
      if (data) {
        setProjects(data)
        if (data.length > 0) setSelectedProjectId(data[0].id)
      }
    }
    fetchProjects()
  }, [supabase])

  useEffect(() => {
    async function fetchTeamMembers() {
      if (!selectedProjectId) return
      
      const { data: project } = await supabase
        .from('projects')
        .select('team_id')
        .eq('id', selectedProjectId)
        .single()

      if (project?.team_id) {
        const { data: members } = await supabase
          .from('profiles')
          .select('id, full_name, email')
          .eq('team_id', project.team_id)
          .order('full_name')
        
        setTeamMembers(members || [])
      }
    }
    fetchTeamMembers()
  }, [selectedProjectId, supabase])

  async function generateTasks(e: React.FormEvent) {
    e.preventDefault()
    if (!prompt.trim()) return
    setLoading(true)
    setError('')
    setTasks([])
    setImported(false)
    
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt, 
          context: { 
            projectName: projects.find(p => p.id === selectedProjectId)?.name || 'New Project' 
          } 
        })
      })
      if (!res.ok) throw new Error('Failed to generate tasks')
      const data = await res.json()
      setTasks(data.tasks || [])
    } catch (err: any) {
      setError(err.message || 'An error occurred.')
    } finally {
      setLoading(false)
    }
  }

  async function importTasks() {
    if (!selectedProjectId) {
      setError('Please select a project to import tasks into.')
      return
    }

    setImporting(true)
    setError('')
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Unauthorized')

      const { data: projectData } = await supabase
        .from('projects')
        .select('team_id')
        .eq('id', selectedProjectId)
        .single()

      const tasksToInsert = tasks.map(t => ({
        title: t.title,
        description: t.description,
        priority: t.priority || 'medium',
        project_id: selectedProjectId,
        team_id: projectData?.team_id,
        assignee_id: selectedAssigneeId || null,
        created_by: user.id,
        status: 'todo'
      }))

      const { error: insertError } = await supabase
        .from('tasks')
        .insert(tasksToInsert)

      if (insertError) throw insertError

      setImported(true)
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'Failed to import tasks.')
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="w-full space-y-10 animate-in fade-in duration-700">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 text-indigo-400">
          <Sparkles className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-foreground">AI Intelligence</h1>
          <p className="text-muted-foreground font-medium italic">Describe your tactical objective to generate a structured deployment plan.</p>
        </div>
      </div>

      <div className="bg-card border border-border shadow-2xl rounded-[2.5rem] overflow-hidden">
        <div className="p-8 md:p-10 space-y-8">
          <form onSubmit={generateTasks} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Target Project</label>
              <div className="relative group">
                <Folder className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-muted/30 border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-bold text-sm appearance-none"
                >
                  <option value="" disabled>Select a mission target...</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Default Assignee (Optional)</label>
              <div className="relative group">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <select
                  value={selectedAssigneeId}
                  onChange={(e) => setSelectedAssigneeId(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-muted/30 border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-bold text-sm appearance-none"
                >
                  <option value="">Unassigned (Team Pool)</option>
                  {teamMembers.map((m) => (
                    <option key={m.id} value={m.id}>{m.full_name || m.email}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Mission Objective</label>
              <div className="relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. Build a comprehensive e-commerce platform with Stripe integration..."
                  className="w-full bg-muted/30 border border-border rounded-2xl p-6 text-foreground text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none h-40 transition-all placeholder:text-muted-foreground/30"
                />
                <div className="absolute bottom-4 right-4 text-[9px] font-bold text-muted-foreground/40 bg-muted/50 px-2 py-1 rounded">
                   Claude 3.5 Sonnet Integration
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-[1.01] active:scale-[0.99] transition-all shadow-xl shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? 'Analyzing Strategy...' : 'Generate Deployment Plan'}
            </button>
            
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs font-bold">
                <AlertCircle className="w-4 h-4" /> {error}
              </div>
            )}
          </form>

          <AnimatePresence>
            {tasks.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: 20 }}
                className="pt-8 border-t border-border/50 space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-black tracking-tight flex items-center gap-3">
                    Tactical Breakdown
                    <span className="text-[10px] px-2 py-0.5 bg-muted rounded-full text-muted-foreground">{tasks.length} Operations</span>
                  </h2>
                  <button
                    onClick={importTasks}
                    disabled={importing || imported}
                    className={`px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 ${
                      imported 
                        ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 cursor-not-allowed' 
                        : 'bg-foreground text-background hover:scale-[1.05] active:scale-95 shadow-xl shadow-foreground/10'
                    }`}
                  >
                    {importing ? <Loader2 className="w-3 h-3 animate-spin" /> : 
                     imported ? <Check className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />}
                    {imported ? 'Deployed to Mission' : 'Deploy To Dashboard'}
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {tasks.map((task, i) => (
                    <motion.div 
                      key={i} 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="p-5 bg-muted/20 border border-border/50 rounded-2xl hover:border-primary/30 transition-colors group"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-bold text-foreground leading-snug text-sm group-hover:text-primary transition-colors">{task.title}</h3>
                        <span className={`text-[8px] px-2 py-1 rounded-lg uppercase tracking-widest font-black ml-3 shrink-0 ${
                          task.priority === 'urgent' ? 'bg-red-500/10 text-red-500' :
                          task.priority === 'high' ? 'bg-orange-500/10 text-orange-500' :
                          'bg-blue-500/10 text-blue-500'
                        }`}>
                          {task.priority || 'medium'}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground font-medium mb-3 line-clamp-2 h-8">{task.description}</p>
                      {task.estimated_hours && (
                        <span className="text-[9px] bg-muted text-muted-foreground px-2 py-1 rounded-md font-bold uppercase tracking-tighter">
                          ETA: {task.estimated_hours} Hours
                        </span>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
