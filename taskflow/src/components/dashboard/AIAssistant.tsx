'use client'

import { useEffect, useState } from 'react'
import { 
  Sparkles, 
  Loader2, 
  ArrowRight, 
  Check, 
  Folder, 
  AlertCircle, 
  Users, 
  ChevronDown, 
  ShieldAlert, 
  Zap, 
  Scale,
  FileSearch,
  BookOpen,
  Terminal,
  History,
  Save,
  Trash2,
  X,
  ChevronRight
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import { cn } from '@/lib/utils'

export function AIAssistant() {
  const [prompt, setPrompt] = useState('')
  const [tasks, setTasks] = useState<any[]>([])
  const [report, setReport] = useState<string>('')
  const [metrics, setMetrics] = useState<any>(null)
  const [projects, setProjects] = useState<any[]>([])
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  const [history, setHistory] = useState<any[]>([])
  const [selectedProjectId, setSelectedProjectId] = useState<string>('')
  const [selectedAssigneeId, setSelectedAssigneeId] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [importing, setImporting] = useState(false)
  const [imported, setImported] = useState(false)
  const [savingHistory, setSavingHistory] = useState(false)
  const [archiveSaved, setArchiveSaved] = useState(false)
  const [error, setError] = useState('')
  const [isReportExpanded, setIsReportExpanded] = useState(true)
  const [showHistory, setShowHistory] = useState(false)
  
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
    fetchHistory()
  }, [])

  async function fetchHistory() {
    try {
      const res = await fetch('/api/ai/history')
      if (res.ok) {
        const data = await res.json()
        setHistory(data)
      }
    } catch (err) {
      console.error('Failed to fetch tactical history', err)
    }
  }

  useEffect(() => {
    let active = true
    
    async function fetchTeamMembers() {
      if (!selectedProjectId) return
      
      const { data: project } = await supabase
        .from('projects')
        .select('team_id')
        .eq('id', selectedProjectId)
        .single()

      if (!active) return

      if (project?.team_id) {
        const { data: members } = await supabase
          .from('profiles')
          .select('id, full_name, email')
          .eq('team_id', project.team_id)
          .order('full_name')
        
        if (active) setTeamMembers(members || [])
      } else {
        // Fallback: Fetch current user for personal missions
        const { data: { user } } = await supabase.auth.getUser()
        if (user && active) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('id, full_name, email')
            .eq('id', user.id)
            .single()
          
          if (active) setTeamMembers(profile ? [profile] : [])
        } else if (active) {
          setTeamMembers([])
        }
      }
    }
    fetchTeamMembers()
    
    return () => { active = false }
  }, [selectedProjectId])

  async function generateTasks(e: React.FormEvent) {
    e.preventDefault()
    if (!prompt.trim()) return
    setLoading(true)
    setError('')
    setTasks([])
    setReport('')
    setMetrics(null)
    setImported(false)
    setArchiveSaved(false)
    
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
      if (!res.ok) throw new Error('Failed to generate tactical intel')
      const data = await res.json()
      
      setTasks(data.tasks || [])
      setReport(data.report || '')
      setMetrics(data.metrics || null)
    } catch (err: any) {
      setError(err.message || 'An error occurred during strategy analysis.')
    } finally {
      setLoading(false)
    }
  }

  async function saveToArchive() {
    if (!tasks.length || savingHistory) return
    setSavingHistory(true)
    try {
      const res = await fetch('/api/ai/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: selectedProjectId,
          prompt,
          report,
          metrics,
          tasks
        })
      })
      if (res.ok) {
        setArchiveSaved(true)
        fetchHistory()
      }
    } catch (err) {
      console.error('Failed to archive strategy', err)
    } finally {
      setSavingHistory(false)
    }
  }

  async function deleteFromHistory(id: string, e: React.MouseEvent) {
    e.stopPropagation()
    try {
      const res = await fetch(`/api/ai/history?id=${id}`, { method: 'DELETE' })
      if (res.ok) {
        setHistory(prev => prev.filter(h => h.id !== id))
      }
    } catch (err) {
      console.error('Failed to delete history item', err)
    }
  }

  const loadHistoryItem = (item: any) => {
    setPrompt(item.prompt)
    setTasks(item.tasks)
    setReport(item.report)
    setMetrics(item.metrics)
    setSelectedProjectId(item.project_id || '')
    setImported(false)
    setArchiveSaved(true)
    setShowHistory(false)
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
      setError(err.message || 'Failed to deploy mission to dashboard.')
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="w-full space-y-10 animate-in fade-in duration-700 pb-20 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 text-indigo-400">
            <Sparkles className="w-6 h-6" />
            </div>
            <div>
            <h1 className="text-4xl font-black tracking-tighter text-foreground">Strategic AI</h1>
            <p className="text-muted-foreground font-medium italic">Advanced architectural reasoning and mission parameter optimization.</p>
            </div>
        </div>

        <button 
           onClick={() => setShowHistory(true)}
           className="flex items-center gap-2 px-6 py-3 bg-card border border-border hover:border-primary/50 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl group"
        >
            <History className="w-4 h-4 text-primary group-hover:rotate-[-20deg] transition-transform" /> Strategic Archive
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
        {/* Input Control Center */}
        <div className="xl:col-span-5 space-y-6">
          <div className="bg-card border border-border shadow-2xl rounded-[2.5rem] overflow-hidden">
            <div className="p-8 md:p-10 space-y-8">
              <form onSubmit={generateTasks} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Target Project</label>
                  <div className="relative group">
                    <Folder className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <select
                      value={selectedProjectId}
                      onChange={(e) => {
                        setSelectedProjectId(e.target.value)
                        setSelectedAssigneeId('')
                      }}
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
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Operational Goal</label>
                  <div className="relative">
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="e.g. Architect a highly scalable auth service with RBAC and JWT rotation strategy..."
                      className="w-full bg-muted/30 border border-border rounded-2xl p-6 text-foreground text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none h-48 transition-all placeholder:text-muted-foreground/30"
                    />
                    <div className="absolute bottom-4 right-4 text-[9px] font-bold text-muted-foreground/40 bg-muted/50 px-2 py-1 rounded">
                       Tactical Strategy Module Active
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !prompt.trim()}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-[1.01] active:scale-[0.99] transition-all shadow-xl shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  {loading ? 'Running Strategic Simulation...' : 'Generate Mission Intel'}
                </button>
                
                {error && (
                  <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs font-bold animate-shake">
                    <AlertCircle className="w-4 h-4" /> {error}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Intelligence Output Display */}
        <div className="xl:col-span-7 space-y-6">
          <AnimatePresence mode="wait">
            {tasks.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Save to Archive Warning/Indicator */}
                {!archiveSaved && (
                   <div className="p-5 bg-indigo-500/10 border border-indigo-500/20 rounded-[1.8rem] flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                         <div className="h-10 w-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                            <Save className="w-5 h-5" />
                         </div>
                         <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Tactical Suggestion</p>
                            <p className="text-[11px] text-foreground/80 font-bold">Archive this strategy to maintain historical tactical continuity.</p>
                         </div>
                      </div>
                      <button 
                         onClick={saveToArchive}
                         disabled={savingHistory}
                         className="px-5 py-2.5 bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:bg-indigo-600 disabled:opacity-50"
                      >
                         {savingHistory ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Save Strategy'}
                      </button>
                   </div>
                )}

                {/* Metrics Header */}
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Strategic Risk', value: metrics?.risk_level || 'Calculating...', icon: ShieldAlert, color: 'text-amber-500' },
                    { label: 'System Complexity', value: metrics?.complexity || 'Analyzing...', icon: Scale, color: 'text-indigo-500' },
                    { label: 'Tactical Effort', value: `${metrics?.estimated_total_hours || '0'} Ops/H`, icon: Zap, color: 'text-emerald-500' },
                  ].map((m, i) => (
                    <div key={i} className="p-4 bg-card border border-border rounded-2xl flex flex-col items-center text-center shadow-lg">
                      <m.icon className={cn("w-4 h-4 mb-2", m.color)} />
                      <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground mb-1">{m.label}</p>
                      <p className="text-xs font-black text-foreground">{m.value}</p>
                    </div>
                  ))}
                </div>

                {/* Intelligence Briefing Report */}
                {report && (
                  <div className="bg-card border border-border rounded-[2rem] overflow-hidden shadow-2xl">
                    <button 
                      onClick={() => setIsReportExpanded(!isReportExpanded)}
                      className="w-full p-6 flex items-center justify-between bg-primary/5 hover:bg-primary/10 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <FileSearch className="w-5 h-5 text-primary" />
                        <h3 className="font-black text-sm uppercase tracking-widest text-foreground">Strategic Intelligence Brief</h3>
                      </div>
                      <ChevronDown className={cn("w-5 h-5 transition-transform duration-500", isReportExpanded ? "rotate-180" : "rotate-0")} />
                    </button>
                    
                    <AnimatePresence>
                      {isReportExpanded && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className={cn(
                              "p-8 prose prose-invert prose-sm max-w-none border-t border-border/50",
                              "text-muted-foreground font-medium leading-relaxed prose-headings:text-foreground prose-headings:font-black prose-headings:tracking-tight",
                              "prose-strong:text-primary prose-strong:font-black"
                            )}>
                            <ReactMarkdown>
                              {report}
                            </ReactMarkdown>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Tactical Breakdown List */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-2">
                     <h3 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
                       <BookOpen className="w-4 h-4" /> Tactical Operations List
                     </h3>
                     <button
                        onClick={importTasks}
                        disabled={importing || imported}
                        className={cn(
                          "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl",
                          imported ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-foreground text-background"
                        )}
                     >
                        {importing ? 'Deploying...' : imported ? 'Mission Active' : 'Commit To Roster'}
                     </button>
                  </div>

                  <div className="grid gap-4">
                    {tasks.map((task, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-card border border-border rounded-[1.8rem] p-6 shadow-xl relative group overflow-hidden"
                      >
                         <div className="flex justify-between items-start mb-4">
                            <h4 className="font-black text-base text-foreground group-hover:text-primary transition-colors">{task.title}</h4>
                            <span className={cn(
                               "text-[8px] font-black px-2 py-1 rounded uppercase tracking-widest",
                               task.priority === 'urgent' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'
                            )}>
                               {task.priority}
                            </span>
                         </div>
                         <p className="text-xs text-muted-foreground font-medium mb-6 leading-relaxed italic border-l-2 border-primary/20 pl-4">
                            {task.description}
                         </p>

                         {/* Upgrade Recommendation Matrix */}
                         <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 flex items-start gap-3 relative">
                            <Zap className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                            <div>
                               <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Intelligence Upgrade Found</p>
                               <p className="text-[10px] text-foreground/80 font-bold leading-normal">{task.upgrade_recommendation || 'Standard implementation path recommended.'}</p>
                            </div>
                         </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {!loading && tasks.length === 0 && !report && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center p-10 bg-card/30 backdrop-blur-md border border-border border-dashed rounded-[2.5rem] opacity-40 text-center"
              >
                <Terminal className="w-12 h-12 mb-4" />
                <p className="text-sm font-black uppercase tracking-widest">Waiting for Mission Directives...</p>
                <p className="text-[10px] max-w-xs mt-2">Initialize the generation engine to receive architectural briefings and tactical breakdowns.</p>
              </motion.div>
            )}

            {loading && (
               <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center p-10 bg-card/30 backdrop-blur-md border border-primary/20 rounded-[2.5rem] text-center"
              >
                <div className="relative mb-6">
                  <div className="w-20 h-20 rounded-full border-4 border-primary/10 border-t-primary animate-spin" />
                  <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-primary animate-pulse" />
                </div>
                <p className="text-sm font-black uppercase tracking-[0.2em] text-primary">Synthesizing Deployment Strategy</p>
                <p className="text-[10px] text-muted-foreground mt-2 animate-pulse font-mono tracking-tighter">Analyzing project constraints • Mitigating risks • Optimizing tactical path</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Strategic Archive Sidebar Overlay */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-card border-l border-border z-[101] shadow-2xl flex flex-col"
            >
               <div className="p-8 border-b border-border flex items-center justify-between bg-muted/30">
                  <div className="flex items-center gap-3">
                     <History className="w-5 h-5 text-primary" />
                     <h2 className="text-lg font-black uppercase tracking-tight">Strategic Archive</h2>
                  </div>
                  <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-muted rounded-xl transition-colors">
                     <X className="w-5 h-5" />
                  </button>
               </div>

               <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {history.length > 0 ? history.map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => loadHistoryItem(item)}
                      className="group p-5 bg-muted/30 border border-border rounded-2xl cursor-pointer hover:border-primary/50 transition-all relative overflow-hidden"
                    >
                       <div className="flex justify-between items-start mb-2">
                          <p className="text-[10px] font-black uppercase tracking-widest text-primary">
                             {new Date(item.created_at).toLocaleDateString()} • {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                          <button 
                            onClick={(e) => deleteFromHistory(item.id, e)}
                            className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/10 text-red-500 rounded-lg transition-all"
                          >
                             <Trash2 className="w-3.5 h-3.5" />
                          </button>
                       </div>
                       <h3 className="font-bold text-sm text-foreground line-clamp-1 mb-2">{item.prompt}</h3>
                       <div className="flex items-center gap-3">
                          <span className="text-[9px] font-black uppercase text-muted-foreground/60 flex items-center gap-1">
                             <BookOpen className="w-2.5 h-2.5" /> {item.tasks?.length || 0} Ops
                          </span>
                          <span className="text-[9px] font-black uppercase text-muted-foreground/60 flex items-center gap-1">
                             <ShieldAlert className="w-2.5 h-2.5" /> {item.metrics?.risk_level}
                          </span>
                       </div>
                       <ChevronRight className="absolute right-4 bottom-4 w-4 h-4 text-primary opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all" />
                    </div>
                  )) : (
                    <div className="h-full flex flex-col items-center justify-center opacity-30 p-10 text-center">
                       <History className="w-12 h-12 mb-4" />
                       <p className="text-sm font-black uppercase tracking-widest">Archive Empty</p>
                       <p className="text-[10px] mt-2 italic">Save your strategic generated plans to preserve tactical intel here.</p>
                    </div>
                  )}
               </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
