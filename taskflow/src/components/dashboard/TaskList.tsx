'use client'

import React, { useState } from 'react'
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  Clock, 
  MoreVertical, 
  Pencil, 
  Trash2, 
  AlertTriangle,
  Loader2
} from 'lucide-react'
import { TaskModal } from '@/components/dashboard/TaskModal'
import { useRouter } from 'next/navigation'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { motion, AnimatePresence } from 'framer-motion'

interface TaskListProps {
  initialTasks: any[]
}

export function TaskList({ initialTasks }: TaskListProps) {
  const [tasks, setTasks] = useState(initialTasks)
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const router = useRouter()

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'done': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />
      case 'in_progress': return <Clock className="w-5 h-5 text-amber-500" />
      case 'review': return <AlertTriangle className="w-5 h-5 text-purple-500" />
      default: return <Circle className="w-5 h-5 text-slate-500" />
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
    <div className="w-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-foreground mb-2">OPERATIONS Central</h1>
          <p className="text-muted-foreground font-medium">Manage your missions and strategic objectives.</p>
        </div>
        <button 
          onClick={handleCreate}
          className="group flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" /> New mission
        </button>
      </div>

      <div className="bg-card/30 backdrop-blur-md border border-border shadow-2xl rounded-[2.5rem] overflow-hidden">
        {tasks?.length ? (
          <div className="divide-y divide-border/50">
            <AnimatePresence initial={false}>
              {tasks.map((task) => (
                <motion.div 
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-5 flex items-center justify-between hover:bg-muted/50 transition-all group"
                >
                  <div className="flex items-start gap-4 flex-1">
                    <div className="mt-1">{getStatusIcon(task.status)}</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-bold text-foreground mb-1 leading-snug group-hover:text-primary transition-colors truncate">
                        {task.title}
                      </h3>
                      <div className="flex items-center gap-3">
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                          {task.project?.name && (
                            <span className="bg-secondary text-secondary-foreground px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-tighter border border-border/50">
                              {task.project.name}
                            </span>
                          )}
                          {task.assignee?.full_name && (
                            <span className="text-[11px] font-medium opacity-70">
                              Assignee: <span className="text-foreground font-bold">{task.assignee.full_name}</span>
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 ml-4 shrink-0">
                    <span className={`text-[9px] px-2.5 py-1.5 rounded-xl uppercase tracking-widest font-black border ${
                      task.priority === 'urgent' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                      task.priority === 'high' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                      task.priority === 'medium' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                      'bg-muted text-muted-foreground border-border'
                    }`}>
                      {task.priority || 'medium'}
                    </span>

                    <DropdownMenu.Root>
                      <DropdownMenu.Trigger asChild>
                        <button className="h-9 w-9 rounded-xl border border-border flex items-center justify-center hover:bg-muted transition-colors opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100">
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
                            <Pencil className="w-4 h-4" /> Edit Mission
                          </DropdownMenu.Item>
                          <DropdownMenu.Separator className="h-px bg-border my-1" />
                          <DropdownMenu.Item 
                            onClick={() => handleDelete(task.id)}
                            disabled={deletingId === task.id}
                            className="flex items-center gap-2 px-3 py-2 text-sm font-bold text-red-500 rounded-xl outline-none hover:bg-red-500 hover:text-white cursor-pointer transition-colors"
                          >
                            {deletingId === task.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                            Abort Mission
                          </DropdownMenu.Item>
                        </DropdownMenu.Content>
                      </DropdownMenu.Portal>
                    </DropdownMenu.Root>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="p-20 text-center">
            <div className="h-16 w-16 rounded-[2rem] bg-muted/50 flex items-center justify-center mx-auto mb-6 border border-border shadow-inner">
               <CheckCircle2 className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-black text-foreground mb-2">No active missions.</h3>
            <p className="text-muted-foreground font-medium mb-8">Your workspace is clear. Initialize a new mission to begin.</p>
            <button 
              onClick={handleCreate}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 transition-transform active:scale-95"
            >
              Start Mission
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
