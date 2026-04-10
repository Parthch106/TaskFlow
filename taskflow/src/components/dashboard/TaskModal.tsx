'use client'

import React, { useEffect, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X, Plus, Loader2, Calendar, Flag, Folder, Type, AlignLeft } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createTaskSchema } from '@/lib/validations'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'

type TaskFormValues = z.infer<typeof createTaskSchema>

interface TaskModalProps {
  task?: any // If provided, we are in Edit mode
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function TaskModal({ task, isOpen, onClose, onSuccess }: TaskModalProps) {
  const [loading, setLoading] = useState(false)
  const [projects, setProjects] = useState<any[]>([])
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  const [serverError, setServerError] = useState<string | null>(null)
  const [userProfile, setUserProfile] = useState<any>(null)

  const router = useRouter()
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors }
  } = useForm<TaskFormValues>({
    resolver: zodResolver(createTaskSchema) as any,
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      status: task?.status || 'todo',
      priority: task?.priority || 'medium',
      project_id: task?.project_id || undefined,
      team_id: task?.team_id || undefined,
      due_date: task?.due_date || '',
    }
  })

  const selectedProjectId = watch('project_id')

  useEffect(() => {
    async function fetchData() {
      // 1. Fetch User Profile
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profile } = await supabase
        .from('profiles')
        .select('*, team:teams(name)')
        .eq('id', user.id)
        .single()
      
      setUserProfile(profile)

      // 2. Fetch Projects (filtered by team if member)
      const query = supabase.from('projects').select('id, name, team_id').order('name')
      
      // PostgREST/RLS will handle filtering, but we can be explicit
      const { data: projectList } = await query
      if (projectList) setProjects(projectList)

      // 2.5 Fetch Team Members for Admins/Managers to assign tasks
      if (profile?.role === 'admin' || profile?.role === 'manager') {
        const teamQuery = supabase.from('profiles').select('id, full_name, role').order('full_name')
        // Automatically RLS restricts them to their team's profiles, or all if admin
        const { data: members } = await teamQuery
        if (members) setTeamMembers(members)
      }

      // 3. Reset form if in edit mode

      if (task) {
        reset({
          title: task.title,
          description: task.description || '',
          status: task.status,
          priority: task.priority,
          project_id: task.project_id || undefined,
          team_id: task.team_id,
          due_date: task.due_date || '',
        })
      } else {
        reset({
          title: '',
          description: '',
          status: 'todo',
          priority: 'medium',
          due_date: '',
          team_id: profile?.team_id
        })
      }
    }

    if (isOpen) {
      fetchData()
    }
  }, [isOpen, task, reset, supabase])

  const onSubmit = async (values: TaskFormValues) => {
    setLoading(true)
    setServerError(null)

    try {
      // Deriving team_id: Project's team wins, otherwise user's team
      const targetProject = projects.find(p => p.id === values.project_id)
      const payload = {
        ...values,
        assignee_id: values.assignee_id === '' ? null : values.assignee_id,
        due_date: values.due_date === '' ? null : values.due_date,
        team_id: targetProject?.team_id || values.team_id || userProfile?.team_id
      }

      const url = task ? `/api/tasks/${task.id}` : '/api/tasks'

      const method = task ? 'PATCH' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Something went wrong')
      }

      onSuccess()
      onClose()
      router.refresh()
    } catch (err: any) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="fixed left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%] w-full max-w-lg z-50 p-1"
              >
                <div className="bg-card border border-border shadow-2xl rounded-[2.5rem] overflow-hidden">
                  <div className="p-8 md:p-10">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <Dialog.Title className="text-2xl font-black tracking-tight text-foreground">
                          {task ? 'Edit Task' : 'New Mission'}
                        </Dialog.Title>
                        <Dialog.Description className="text-sm text-muted-foreground mt-1 font-medium">
                          {task ? 'Update task details and priority.' : 'Initialize a new task in your workspace.'}
                        </Dialog.Description>
                      </div>
                      <Dialog.Close asChild>
                        <button className="h-10 w-10 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors">
                          <X className="w-5 h-5 text-muted-foreground" />
                        </button>
                      </Dialog.Close>
                    </div>

                    {serverError && (
                      <div className="p-3 mb-6 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs font-bold text-center">
                        {serverError}
                      </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                      {/* Title */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Task Title</label>
                        <div className="relative group">
                          <Type className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                          <input
                            {...register('title')}
                            placeholder="Identify project bottlenecks..."
                            className={`w-full pl-12 pr-4 py-3.5 bg-muted/30 border ${errors.title ? 'border-red-500' : 'border-border'} rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/30 font-bold text-sm`}
                          />
                        </div>
                        {errors.title && <span className="text-[10px] text-red-500 font-bold ml-1">{errors.title.message}</span>}
                      </div>

                      {/* Description */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Description</label>
                        <div className="relative group">
                          <AlignLeft className="absolute left-4 top-4 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                          <textarea
                            {...register('description')}
                            placeholder="Detailed requirements and constraints..."
                            rows={3}
                            className={`w-full pl-12 pr-4 py-3.5 bg-muted/30 border ${errors.description ? 'border-red-500' : 'border-border'} rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/30 font-medium text-sm resize-none`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {/* Project */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Project</label>
                          <div className="relative group">
                            <Folder className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <select
                              {...register('project_id')}
                              className="w-full pl-12 pr-4 py-3.5 bg-muted/30 border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-bold text-sm appearance-none"
                            >
                              <option value="">No Project</option>
                              {projects.map((p) => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Priority */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Priority</label>
                          <div className="relative group">
                            <Flag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <select
                              {...register('priority')}
                              className="w-full pl-12 pr-4 py-3.5 bg-muted/30 border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-bold text-sm appearance-none"
                            >
                              <option value="low">Low</option>
                              <option value="medium">Medium</option>
                              <option value="high">High</option>
                              <option value="urgent">Urgent</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {/* Status */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Status</label>
                          <select
                            {...register('status')}
                            className="w-full px-4 py-3.5 bg-muted/30 border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-bold text-sm"
                          >
                            <option value="todo">Assigned</option>
                            <option value="in_progress">In Progress</option>
                            <option value="review">Submitted (Ready for Review)</option>
                            <option value="done">Reviewed (Completed)</option>
                          </select>
                        </div>

                        {/* Assignee Selection (Admins/Managers Only) */}
                        {(userProfile?.role === 'admin' || userProfile?.role === 'manager') ? (
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Assign Agent</label>
                            <div className="relative group">
                              <select
                                {...register('assignee_id')}
                                className="w-full pl-4 pr-4 py-3.5 bg-muted/30 border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-bold text-sm appearance-none"
                              >
                                <option value="">Unassigned</option>
                                {teamMembers.map((m) => (
                                  <option key={m.id} value={m.id}>{m.full_name} ({m.role})</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        ) : (
                          <div className="hidden" />
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        {/* Due Date */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Due Date</label>
                          <div className="relative group">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <input
                              type="date"
                              {...register('due_date')}
                              className="w-full pl-12 pr-4 py-3.5 bg-muted/30 border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-bold text-sm"
                            />
                          </div>
                        </div>
                      </div>


                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 mt-4 bg-primary text-primary-foreground rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                        {task ? (loading ? 'Updating...' : 'Save Changes') : (loading ? 'Creating...' : 'Launch Task')}
                      </button>
                    </form>
                  </div>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
