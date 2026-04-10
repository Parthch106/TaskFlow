'use client'

import React, { useState } from 'react'
import { 
  Plus, 
  MoreVertical, 
  Pencil, 
  Trash2, 
  Folder,
  Loader2,
  ExternalLink,
  Target
} from 'lucide-react'
import { ProjectModal } from '@/components/dashboard/ProjectModal'
import { useRouter } from 'next/navigation'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'

interface ProjectListProps {
  initialProjects: any[]
  userRole: string
}

export function ProjectList({ initialProjects, userRole }: ProjectListProps) {
  const [projects, setProjects] = useState(initialProjects)
  const [selectedProject, setSelectedProject] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const router = useRouter()

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to terminate this mission target? This will delete all associated tasks.')) return
    
    setDeletingId(id)
    try {
      const response = await fetch(`/api/projects/${id}`, { method: 'DELETE' })
      if (response.ok) {
        setProjects(prev => prev.filter(p => p.id !== id))
        router.refresh()
      }
    } catch (err) {
      console.error('Failed to delete project', err)
    } finally {
      setDeletingId(null)
    }
  }

  const handleEdit = (project: any) => {
    setSelectedProject(project)
    setIsModalOpen(true)
  }

  const handleCreate = () => {
    setSelectedProject(null)
    setIsModalOpen(true)
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-foreground mb-2">STRATEGICAL Missions</h1>
          <p className="text-muted-foreground font-medium italic">Define your high-level objectives and tactical targets.</p>
        </div>
        {(userRole === 'admin' || userRole === 'manager') && (
          <button 
            onClick={handleCreate}
            className="group flex items-center gap-2 bg-foreground text-background hover:bg-foreground/90 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-foreground/10 hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" /> Establish Target
          </button>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {projects?.length ? projects.map((project, idx) => (
            <motion.div
              layout
              key={project.id}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ delay: idx * 0.05 }}
              className="group relative bg-card border border-border shadow-sm rounded-[2.5rem] p-8 hover:border-primary/50 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/5"
            >
              {/* Tactical Status Decoration */}
              <div 
                className="absolute top-8 left-8 w-1.5 h-6 rounded-full"
                style={{ backgroundColor: project.color }}
              />

              <div className="flex justify-between items-start mb-6">
                <div 
                  className="h-12 w-12 rounded-2xl flex items-center justify-center border border-border/50 group-hover:scale-110 transition-transform duration-500 shadow-inner"
                  style={{ color: project.color, backgroundColor: `${project.color}10` }}
                >
                  <Target className="w-6 h-6" />
                </div>

                {(userRole === 'admin' || userRole === 'manager' || project.owner_id === 'SELF') && (
                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger asChild>
                      <button className="h-10 w-10 rounded-xl border border-border flex items-center justify-center hover:bg-muted transition-colors opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100">
                        <MoreVertical className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </DropdownMenu.Trigger>
  
                    <DropdownMenu.Portal>
                      <DropdownMenu.Content 
                        className="min-w-[180px] bg-card border border-border rounded-2xl p-1.5 shadow-2xl z-50 overflow-hidden" 
                        sideOffset={5}
                        align="end"
                      >
                        <DropdownMenu.Item 
                          onClick={() => handleEdit(project)}
                          className="flex items-center gap-2 px-3 py-2 text-sm font-bold text-foreground rounded-xl outline-none hover:bg-primary hover:text-primary-foreground cursor-pointer transition-colors"
                        >
                          <Pencil className="w-4 h-4" /> Refine Target
                        </DropdownMenu.Item>
                        <DropdownMenu.Separator className="h-px bg-border my-1" />
                        <DropdownMenu.Item 
                          onClick={() => handleDelete(project.id)}
                          disabled={deletingId === project.id}
                          className="flex items-center gap-2 px-3 py-2 text-sm font-bold text-red-500 rounded-xl outline-none hover:bg-red-500 hover:text-white cursor-pointer transition-colors"
                        >
                          {deletingId === project.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                          Terminate Target
                        </DropdownMenu.Item>
                      </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                  </DropdownMenu.Root>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-black text-foreground group-hover:text-primary transition-colors leading-tight">
                    {project.name}
                  </h3>
                  <p className="text-sm text-muted-foreground font-medium italic mt-1 line-clamp-2 min-h-[2.5rem]">
                    {project.description || 'No strategic brief provided.'}
                  </p>
                </div>

                <div className="pt-4 border-t border-border/50 flex items-center justify-between">
                  <div className={`text-[9px] px-2 py-1 rounded-full uppercase tracking-widest font-black border ${
                    project.status === 'active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                    project.status === 'completed' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                    'bg-muted text-muted-foreground border-border'
                  }`}>
                    {project.status}
                  </div>
                  
                  <Link 
                    href={`/dashboard/tasks?project=${project.id}`}
                    className="flex items-center gap-1.5 text-[10px] font-black text-primary hover:underline"
                  >
                    DEPLOY <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* Decorative Accent */}
              <div 
                className="absolute inset-0 rounded-[2.5rem] opacity-0 group-hover:opacity-10 pointer-events-none transition-opacity duration-700"
                style={{ background: `radial-gradient(circle at top right, ${project.color}, transparent)` }}
              />
            </motion.div>
          )) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full py-24 text-center"
            >
              <div className="h-20 w-20 rounded-[2.5rem] bg-muted/50 flex items-center justify-center mx-auto mb-8 border border-border shadow-inner">
                 <Folder className="w-10 h-10 text-muted-foreground/40" />
              </div>
              <h3 className="text-2xl font-black text-foreground mb-3">No Mission Targets Identified.</h3>
              <p className="text-muted-foreground font-medium italic mb-10 max-w-sm mx-auto">Your tactical map is empty. Establish a new project to start orchestrating missions.</p>
              <button 
                onClick={handleCreate}
                className="px-8 py-4 bg-primary text-primary-foreground rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95"
              >
                Establish Mission
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ProjectModal 
        isOpen={isModalOpen} 
        project={selectedProject}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          // Success handled by router.refresh
        }}
      />
    </div>
  )
}
