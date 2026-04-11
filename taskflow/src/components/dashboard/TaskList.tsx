'use client'

import React, { useState, useMemo, useEffect } from 'react'
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  Clock, 
  MoreVertical, 
  Pencil, 
  Trash2, 
  AlertTriangle,
  Loader2,
  FolderKanban,
  Target,
  Play,
  Send,
  Check,
  RotateCcw,
  User,
  Filter,
  ChevronDown
} from 'lucide-react'
import { TaskModal } from '@/components/dashboard/TaskModal'
import { useRouter } from 'next/navigation'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { ContributionHeatmap } from '@/components/ui/platform/ContributionHeatmap'

interface TaskListProps {
  initialTasks: any[]
  userProfile?: any
  projects?: any[]
}

export function TaskList({ initialTasks, userProfile, projects }: TaskListProps) {
  const [tasks, setTasks] = useState(initialTasks)
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [filterProjectId, setFilterProjectId] = useState<string>('all')
  const router = useRouter()

  // Sync state if server data arrives (e.g. after creating a task)
  useEffect(() => {
    setTasks(initialTasks)
  }, [initialTasks])


  // Prepare heatmap data
  const heatmapData = useMemo(() => {
    const data: Record<string, number> = {}
    tasks.forEach(task => {
      if (task.completed_at || task.status === 'done') {
        const date = task.completed_at 
          ? new Date(task.completed_at).toISOString().split('T')[0]
          : task.created_at.split('T')[0] // Fallback if no completed_at
        data[date] = (data[date] || 0) + 1
      }
    })
    return data
  }, [tasks])

  // Group tasks by project
  const groupedTasks = useMemo(() => {
    const groups: Record<string, any[]> = {}
    
    const filteredTasks = filterProjectId === 'all' 
      ? tasks 
      : tasks.filter(task => task.project_id === filterProjectId || task.project?.id === filterProjectId)

    filteredTasks.forEach(task => {
      const projectName = task.project?.name || 'Unassigned Targets'
      if (!groups[projectName]) groups[projectName] = []
      groups[projectName].push(task)
    })
    return groups
  }, [tasks, filterProjectId])

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'done': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />
      case 'in_progress': return <Clock className="w-5 h-5 text-amber-500" />
      case 'review': return <AlertTriangle className="w-5 h-5 text-purple-500" />
      default: return <Circle className="w-5 h-5 text-slate-500" />
    }
  }

  const handleStatusChange = async (id: string, updatePayload: any) => {
    setUpdatingId(id)
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatePayload),
      })
      if (response.ok) {
        const result = await response.json()
        setTasks(prev => prev.map(t => t.id === id ? { 
          ...t, 
          status: result.data.status, 
          completed_at: result.data.completed_at,
          assignee: result.data.assignee || t.assignee
        } : t))
        router.refresh()
      }
    } catch (err) {
      console.error('Failed to update task status', err)
    } finally {
      setUpdatingId(null)
    }
  }


  const handleDelete = async (id: string) => {

    if (!confirm('Are you sure you want to abort this mission (delete task)?')) return
    
    setDeletingId(id)
    try {
      const response = await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
      if (response.ok) {
        setTasks(prev => prev.filter(t => t.id !== id))
        router.refresh()
      }
    } catch (err) {
      console.error('Failed to delete task', err)
    } finally {
      setDeletingId(null)
    }
  }

  const handleEdit = (task: any) => {
    setSelectedTask(task)
    setIsModalOpen(true)
  }

  const handleCreate = () => {
    setSelectedTask(null)
    setIsModalOpen(true)
  }

  return (
    <div className="w-full space-y-10">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-foreground mb-2 text-glow">TACTICAL Operations</h1>
          <p className="text-muted-foreground font-medium italic">Monitor mission progress and historical activity metrics.</p>
        </div>
        <div className="flex items-center gap-3">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button className="flex items-center gap-3 px-5 py-3 bg-card/30 backdrop-blur-md border border-border rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] text-muted-foreground hover:bg-muted/50 transition-all group">
                <Filter className="w-3.5 h-3.5 text-primary" />
                <span>
                  {filterProjectId === 'all' 
                    ? 'All Strategic Targets' 
                    : projects?.find(p => p.id === filterProjectId)?.name || 'Filtered Mission'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-data-[state=open]:rotate-180" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content className="min-w-[240px] bg-card border border-border rounded-2xl p-1.5 shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in duration-200" sideOffset={8} align="end">
                <DropdownMenu.Item 
                  onClick={() => setFilterProjectId('all')}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl outline-none cursor-pointer transition-all",
                    filterProjectId === 'all' ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}
                >
                  <Target className="w-3.5 h-3.5" /> All Strategic Targets
                </DropdownMenu.Item>
                <DropdownMenu.Separator className="h-px bg-border my-1.5" />
                <div className="px-3 py-2 text-[8px] font-black text-muted-foreground/40 uppercase tracking-[0.2em]">Select Mission</div>
                {projects?.map((project) => (
                  <DropdownMenu.Item 
                    key={project.id}
                    onClick={() => setFilterProjectId(project.id)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl outline-none cursor-pointer transition-all mt-0.5",
                      filterProjectId === project.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                    )}
                  >
                    <FolderKanban className="w-3.5 h-3.5" /> {project.name}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>

          <button 
            onClick={handleCreate}
            className="group flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" /> Deploy Mission
          </button>
        </div>
      </div>

      {/* Mission Activity Heatmap */}
      <div className="grid grid-cols-1 gap-6">
        <ContributionHeatmap 
          data={heatmapData} 
          title="OPERATIONAL ACTIVITY (LAST 365 DAYS)"
          colorScheme="purple"
        />
      </div>

      <div className="space-y-8">
        {Object.entries(groupedTasks).length > 0 ? Object.entries(groupedTasks).map(([projectName, projectTasks]) => (
          <div key={projectName} className="space-y-6">
            <div className="flex items-center gap-3 px-2">
              <div className="p-2 bg-primary/10 rounded-xl border border-primary/20">
                <FolderKanban className="w-4 h-4 text-primary" />
              </div>
              <h2 className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground/80">{projectName}</h2>
              <div className="flex-1 h-px bg-gradient-to-r from-border/50 to-transparent" />
            </div>
            
            <div className="bg-card/30 backdrop-blur-md border border-border shadow-2xl rounded-[2.5rem] overflow-hidden relative">
              <div className="divide-y divide-border/50">
                <AnimatePresence initial={false}>
                  {(projectTasks as any[]).map((task) => (
                    <motion.div 
                      key={task.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="p-6 flex items-center justify-between hover:bg-muted/30 transition-all group"
                    >
                      <div className="flex items-start gap-5 flex-1">
                        <div className="mt-1 transition-transform group-hover:scale-110">{getStatusIcon(task.status)}</div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-black text-foreground mb-1 leading-snug group-hover:text-primary transition-colors truncate tracking-tight">
                            {task.title}
                          </h3>
                          <div className="flex items-center gap-4">
                          <div className="flex items-center gap-4 mt-3">
                            {task.assignee?.full_name ? (
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 overflow-hidden flex items-center justify-center text-[10px] font-black text-primary shadow-inner">
                                  {task.assignee.avatar_url ? (
                                    <img src={task.assignee.avatar_url} alt="Agent" className="w-full h-full object-cover" />
                                  ) : (
                                    task.assignee.full_name.charAt(0)
                                  )}
                                </div>
                                <div className="flex flex-col">
                                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Assigned Agent</span>
                                  <span className="text-[11px] font-bold text-foreground/80">{task.assignee.full_name}</span>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 group/assign cursor-pointer">
                                <div className="w-8 h-8 rounded-lg bg-muted border border-dashed border-border flex items-center justify-center text-muted-foreground/40 group-hover/assign:border-primary/50 group-hover/assign:text-primary transition-all">
                                  <User className="w-4 h-4" />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 group-hover/assign:text-primary transition-all underline decoration-dashed underline-offset-4">Open Slot</span>
                              </div>
                            )}
                          </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 ml-4 shrink-0">
                        {/* Tactical Actions */}
                        <div className="flex items-center gap-2">
                          {updatingId === task.id ? (
                            <Loader2 className="w-4 h-4 animate-spin text-primary" />
                          ) : (
                            <>
                              {/* Tactical Actions for All Roles */}
                              <>
                                {task.status === 'todo' && (!task.assignee_id || task.assignee_id === userProfile?.id) && (
                                  <button 
                                    onClick={(e) => { 
                                      e.stopPropagation(); 
                                      const payload: any = { status: 'in_progress' };
                                      if (userProfile?.id) payload.assignee_id = userProfile.id;
                                      
                                      // Auto-generate due date (3 days from now) if missing
                                      if (!task.due_date) {
                                        const futureDate = new Date();
                                        futureDate.setDate(futureDate.getDate() + 3);
                                        payload.due_date = futureDate.toISOString().split('T')[0];
                                      }
                                      
                                      handleStatusChange(task.id, payload); 
                                    }}
                                    className="h-8 px-3 rounded-lg bg-primary/10 text-primary border border-primary/20 text-[8px] font-black uppercase tracking-[0.15em] hover:bg-primary hover:text-white transition-all flex items-center gap-2"
                                  >
                                    <Play className="w-2.5 h-2.5" /> Start Mission
                                  </button>
                                )}

                                {task.status === 'in_progress' && task.assignee_id === userProfile?.id && (
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); handleStatusChange(task.id, { status: 'review' }); }}
                                    className="h-8 px-3 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[8px] font-black uppercase tracking-[0.15em] hover:bg-amber-500 hover:text-white transition-all flex items-center gap-2"
                                  >
                                    <Send className="w-2.5 h-2.5" /> Submit Intel
                                  </button>
                                )}
                              </>


                              {/* Admin/Manager Actions */}
                              {(userProfile?.role === 'admin' || userProfile?.role === 'manager') && (
                                <div className="flex items-center gap-2">
                                  {task.status === 'review' && (
                                    <>
                                      <button 
                                        onClick={(e) => { e.stopPropagation(); handleStatusChange(task.id, { status: 'done' }); }}
                                        className="h-8 px-3 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[8px] font-black uppercase tracking-[0.15em] hover:bg-emerald-500 hover:text-white transition-all flex items-center gap-2"
                                      >
                                        <Check className="w-2.5 h-2.5" /> Approve
                                      </button>
                                      <button 
                                        onClick={(e) => { e.stopPropagation(); handleStatusChange(task.id, { status: 'in_progress' }); }}
                                        className="h-8 px-3 rounded-lg bg-red-500/10 text-red-500 border border-red-500/20 text-[8px] font-black uppercase tracking-[0.15em] hover:bg-red-500 hover:text-white transition-all flex items-center gap-2"
                                      >
                                        <RotateCcw className="w-2.5 h-2.5" /> Reject
                                      </button>
                                    </>
                                  )}
                                  
                                  {task.status === 'done' && (
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); handleStatusChange(task.id, { status: 'in_progress' }); }}
                                      className="h-8 px-3 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 text-[8px] font-black uppercase tracking-[0.15em] hover:bg-indigo-500 hover:text-white transition-all flex items-center gap-2 shadow-[0_0_10px_rgba(99,102,241,0.1)]"
                                    >
                                      <RotateCcw className="w-2.5 h-2.5" /> Re-Open Mission
                                    </button>
                                  )}
                                </div>
                              )}

                            </>
                          )}
                        </div>


                        <span className={cn(

                          "text-[9px] px-3 py-1.5 rounded-xl uppercase tracking-widest font-black border transition-all",
                          task.priority === 'urgent' ? 'bg-red-500/10 text-red-500 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]' :
                          task.priority === 'high' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                          task.priority === 'medium' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                          'bg-muted text-muted-foreground border-border'
                        )}>
                          {task.priority || 'medium'}
                        </span>

                        <DropdownMenu.Root>
                          <DropdownMenu.Trigger asChild>
                            <button className="h-10 w-10 rounded-xl border border-border flex items-center justify-center hover:bg-muted transition-colors opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100">
                              <MoreVertical className="w-4 h-4 text-muted-foreground" />
                            </button>
                          </DropdownMenu.Trigger>

                          <DropdownMenu.Portal>
                            <DropdownMenu.Content 
                              className="min-w-[160px] bg-card border border-border rounded-2xl p-1.5 shadow-2xl z-50 overflow-hidden" 
                              sideOffset={5}
                              align="end"
                            >
                              <DropdownMenu.Item 
                                onClick={() => handleEdit(task)}
                                className="flex items-center gap-2 px-3 py-2 text-sm font-bold text-foreground rounded-xl outline-none hover:bg-primary hover:text-primary-foreground cursor-pointer transition-colors"
                              >
                                <Pencil className="w-4 h-4" /> Refine Intel
                              </DropdownMenu.Item>
                              <DropdownMenu.Separator className="h-px bg-border my-1" />
                              <DropdownMenu.Item 
                                onClick={() => handleDelete(task.id)}
                                disabled={deletingId === task.id}
                                className="flex items-center gap-2 px-3 py-2 text-sm font-bold text-red-500 rounded-xl outline-none hover:bg-red-500 hover:text-white cursor-pointer transition-colors"
                              >
                                {deletingId === task.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                                Terminate intel
                              </DropdownMenu.Item>
                            </DropdownMenu.Content>
                          </DropdownMenu.Portal>
                        </DropdownMenu.Root>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        )) : (
          <div className="p-32 text-center bg-card/30 backdrop-blur-md rounded-[3rem] border border-border shadow-inner">
            <div className="h-20 w-20 rounded-[2.5rem] bg-muted/50 flex items-center justify-center mx-auto mb-8 border border-border shadow-inner">
               <CheckCircle2 className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-2xl font-black text-foreground mb-3 uppercase tracking-tighter">Negative Missions Found</h3>
            <p className="text-muted-foreground font-medium italic mb-10 max-w-sm mx-auto">Your operational map is empty. Initialize a new mission deployment to start tracking activity.</p>
            <button 
              onClick={handleCreate}
              className="px-8 py-4 bg-primary text-primary-foreground rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95"
            >
              Initialize Deployment
            </button>
          </div>
        )}
      </div>

      <TaskModal 
        isOpen={isModalOpen} 
        task={selectedTask}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          // Success is handled by router.refresh in TaskModal
        }}
      />
    </div>
  )
}

