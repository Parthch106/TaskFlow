'use client'

import React, { useEffect, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X, Loader2, Type, AlignLeft, Palette, LayoutGrid, Folder, Sparkles, ExternalLink } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createProjectSchema } from '@/lib/validations'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'

interface ProjectFormValues {
  name: string
  description?: string
  color: string
  status: 'active' | 'archived' | 'completed'
  team_id?: string
  tech_stack: string
  repository_url?: string
  start_date?: string
  end_date?: string
}

const TACTICAL_COLORS = [
  { name: 'Indigo Pulse', hex: '#6366f1' },
  { name: 'Amber Alert', hex: '#f59e0b' },
  { name: 'Emerald Ops', hex: '#10b981' },
  { name: 'Crimson Strike', hex: '#ef4444' },
  { name: 'Cyan Breach', hex: '#06b6d4' },
  { name: 'Purple Void', hex: '#8b5cf6' },
  { name: 'Rose Recon', hex: '#f43f5e' },
  { name: 'Slate Stealth', hex: '#64748b' },
]

interface ProjectModalProps {
  project?: any
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function ProjectModal({ project, isOpen, onClose, onSuccess }: ProjectModalProps) {
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const [teams, setTeams] = useState<any[]>([])
  const router = useRouter()
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors }
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(createProjectSchema) as any,
    defaultValues: {
      name: project?.name || '',
      description: project?.description || '',
      color: project?.color || '#6366f1',
      status: project?.status || 'active',
      team_id: project?.team_id || undefined,
      tech_stack: project?.tech_stack ? project.tech_stack.join(', ') : '',
      repository_url: project?.repository_url || '',
      start_date: project?.start_date || '',
      end_date: project?.end_date || '',
    }
  })

  const selectedColor = watch('color')

  useEffect(() => {
    async function fetchUserData() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profile } = await supabase
        .from('profiles')
        .select('*, team:teams(name)')
        .eq('id', user.id)
        .single()
      
      setUserProfile(profile)
      
      if (profile?.role === 'admin' || profile?.role === 'manager') {
        const { data: allTeams } = await supabase.from('teams').select('*').order('name')
        if (allTeams) setTeams(allTeams)
      }

      // If creating new and user has a team, default it
      if (!project && profile?.team_id) {
        setValue('team_id', profile.team_id)
      }
    }

    if (isOpen) {
      fetchUserData()
      if (project) {
        reset({
          name: project.name,
          description: project.description || '',
          color: project.color,
          status: project.status,
          team_id: project.team_id,
          tech_stack: project.tech_stack ? project.tech_stack.join(', ') : '',
          repository_url: project.repository_url || '',
          start_date: project.start_date || '',
          end_date: project.end_date || '',
        })
      } else {
        reset({
          name: '',
          description: '',
          color: '#6366f1',
          status: 'active',
          tech_stack: '',
          repository_url: '',
          start_date: '',
          end_date: '',
        })
      }
    }
  }, [isOpen, project, reset, setValue])

  const onSubmit = async (values: any) => {
    setLoading(true)
    setServerError(null)

    try {
      const payload = {
        ...values,
        tech_stack: typeof values.tech_stack === 'string' 
          ? values.tech_stack.split(',').map((s: string) => s.trim()).filter(Boolean)
          : values.tech_stack,
        team_id: values.team_id || userProfile?.team_id
      }

      const url = project ? `/api/projects/${project.id}` : '/api/projects'
      const method = project ? 'PATCH' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const result = await response.json()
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

  const handleAISuggestion = async () => {
    const description = watch('description')
    if (!description) {
      setServerError('Please provide a brief mission briefing first for AI to analyze.')
      return
    }

    setLoading(true)
    setServerError(null)
    try {
      const res = await fetch('/api/ai/suggest-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description })
      })
      if (!res.ok) throw new Error('AI suggestion failed')
      const suggestion = await res.json()
      
      setValue('name', suggestion.name)
      setValue('description', suggestion.description)
      setValue('tech_stack', suggestion.tech_stack.join(', '))
      setValue('color', suggestion.color || '#6366f1')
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
                <div className="bg-card border border-border shadow-2xl rounded-[2.5rem] overflow-hidden max-h-[90vh] flex flex-col">
                  <div className="p-8 md:p-10 overflow-y-auto custom-scrollbar">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <Dialog.Title className="text-2xl font-black tracking-tight text-foreground">
                          {project ? 'Refine Mission Target' : 'Establish Strategic Target'}
                        </Dialog.Title>
                        <Dialog.Description className="text-sm text-muted-foreground mt-1 font-medium italic">
                          {project ? 'Refine your project parameters.' : 'Establish a new mission objective.'}
                        </Dialog.Description>
                      </div>
                      <Dialog.Close asChild>
                        <button className="h-10 w-10 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors">
                          <X className="w-5 h-5 text-muted-foreground" />
                        </button>
                      </Dialog.Close>
                    </div>

                    {serverError && (
                      <div className="p-3 mb-6 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-[10px] font-black uppercase tracking-widest text-center">
                        {serverError}
                      </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                      {/* Name */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Mission Identifier</label>
                        <div className="relative group">
                          <Type className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                          <input
                            {...register('name')}
                            placeholder="e.g. Operation Overlord..."
                            className={`w-full pl-12 pr-4 py-3.5 bg-muted/30 border ${errors.name ? 'border-red-500' : 'border-border'} rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/30 font-bold text-sm`}
                          />
                        </div>
                        {errors.name && <span className="text-[10px] text-red-500 font-bold ml-1">{errors.name.message}</span>}
                      </div>

                      {/* Description */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Mission Briefing</label>
                          {!project && (
                            <button
                              type="button"
                              onClick={handleAISuggestion}
                              disabled={loading}
                              className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
                            >
                              <Sparkles className="w-3 h-3" /> Magic Suggestions
                            </button>
                          )}
                        </div>
                        <div className="relative group">
                          <AlignLeft className="absolute left-4 top-4 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                          <textarea
                            {...register('description')}
                            placeholder="State the primary objective..."
                            rows={3}
                            className={`w-full pl-12 pr-4 py-3.5 bg-muted/30 border ${errors.description ? 'border-red-500' : 'border-border'} rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/30 font-medium text-sm resize-none`}
                          />
                        </div>
                      </div>

                      {/* Tech Stack & Repo URL */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Stack (CSV)</label>
                          <div className="relative group">
                            <LayoutGrid className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                              {...register('tech_stack')}
                              placeholder="React, AWS, etc."
                              className="w-full pl-12 pr-4 py-3.5 bg-muted/30 border border-border rounded-2xl outline-none font-bold text-sm"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Repository URL</label>
                          <div className="relative group">
                            <ExternalLink className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                              {...register('repository_url')}
                              placeholder="https://..."
                              className="w-full pl-12 pr-4 py-3.5 bg-muted/30 border border-border rounded-2xl outline-none font-bold text-sm"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Dates */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Start Date</label>
                          <input
                            type="date"
                            {...register('start_date')}
                            className="w-full px-4 py-3.5 bg-muted/30 border border-border rounded-2xl outline-none font-bold text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">End Date</label>
                          <input
                            type="date"
                            {...register('end_date')}
                            className="w-full px-4 py-3.5 bg-muted/30 border border-border rounded-2xl outline-none font-bold text-sm"
                          />
                        </div>
                      </div>

                      {/* Color Palette */}
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1 flex items-center gap-2">
                           <Palette className="w-3 h-3" /> Tactical Color
                        </label>
                        <div className="grid grid-cols-4 gap-3 p-4 bg-muted/30 rounded-2xl border border-border/50">
                          {TACTICAL_COLORS.map((color) => (
                            <button
                              key={color.hex}
                              type="button"
                              onClick={() => setValue('color', color.hex)}
                              className={cn(
                                "h-10 w-full rounded-xl transition-all relative group",
                                selectedColor === color.hex ? "scale-110 shadow-lg ring-2 ring-primary ring-offset-2 ring-offset-background" : "hover:scale-105"
                              )}
                              style={{ backgroundColor: color.hex }}
                            >
                               {selectedColor === color.hex && (
                                 <motion.div layoutId="color-check" className="absolute inset-0 flex items-center justify-center">
                                    <div className="h-2 w-2 rounded-full bg-white shadow-sm" />
                                 </motion.div>
                               )}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Status & Team Selection */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Status</label>
                          <div className="relative group">
                            <LayoutGrid className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <select
                              {...register('status')}
                              className="w-full pl-12 pr-4 py-3.5 bg-muted/30 border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-bold text-sm appearance-none"
                            >
                              <option value="active">Active Mission</option>
                              <option value="completed">Mission Accomplished</option>
                              <option value="archived">Archived</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Assigned Team</label>
                          <div className="relative group">
                            <Folder className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            {(userProfile?.role === 'admin' || userProfile?.role === 'manager') ? (
                              <select
                                {...register('team_id')}
                                className="w-full pl-12 pr-4 py-3.5 bg-muted/30 border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-bold text-sm appearance-none"
                              >
                                {teams.map((t) => (
                                  <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                              </select>
                            ) : (
                              <div className="w-full pl-12 pr-4 py-3.5 bg-muted/10 border border-border/50 rounded-2xl text-xs font-bold text-muted-foreground flex items-center">
                                {userProfile?.team?.name || 'General Operations'}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 mt-2 bg-primary text-primary-foreground rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                        {project ? (loading ? 'Updating...' : 'Refine Mission') : (loading ? 'Establishing...' : 'Establish Strategy')}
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
