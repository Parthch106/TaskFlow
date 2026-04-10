'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  LayoutGrid, 
  CheckCircle2, 
  Circle, 
  Clock, 
  Plus, 
  Users, 
  Zap, 
  Calendar,
  Search,
  ChevronRight,
  MoreVertical
} from 'lucide-react'

const PROJECTS = [
  { id: '1', name: 'TaskFlow Redesign', icon: '🎨', color: 'bg-purple-500' },
  { id: '2', name: 'API Integration', icon: '🔌', color: 'bg-blue-500' },
  { id: '3', name: 'Mobile App Beta', icon: '📱', color: 'bg-cyan-500' },
]

const INITIAL_TASKS = [
  { id: 't1', title: 'Finalize Gradient Shader', status: 'done', priority: 'High', assignee: 'JD' },
  { id: 't2', title: 'Optimise 3D Landing', status: 'todo', priority: 'High', assignee: 'PC' },
  { id: 't3', title: 'Implement Lazy loading', status: 'todo', priority: 'Medium', assignee: 'AI' },
  { id: 't4', title: 'Add Hero Console', status: 'todo', priority: 'Low', assignee: 'ME' },
]

export function HeroConsole() {
  const [tasks, setTasks] = useState(INITIAL_TASKS)
  const [selectedProject, setSelectedProject] = useState(PROJECTS[0])

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, status: t.status === 'done' ? 'todo' : 'done' } : t
    ))
  }

  return (
    <div className="relative group w-full max-w-5xl xl:max-w-6xl mx-auto aspect-[16/10] lg:aspect-[16/9]">
      {/* Premium Outer Glows (Matching 3D Sphere) */}
      <div className="absolute -inset-1 bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-cyan-500/20 rounded-[2.5rem] blur-2xl opacity-50 group-hover:opacity-100 transition duration-1000" />
      
      {/* Main Console Container */}
      <div className="relative h-full w-full bg-card/10 backdrop-blur-xl border border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col">
        
        {/* Console Header */}
        <div className="h-14 border-b border-white/5 bg-white/5 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full bg-red-500/40" />
              <div className="h-2.5 w-2.5 rounded-full bg-amber-500/40" />
              <div className="h-2.5 w-2.5 rounded-full bg-emerald-500/40" />
            </div>
            <div className="h-4 w-[1px] bg-white/10 mx-2" />
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">
              <Zap className="w-3 h-3 text-primary animate-pulse" />
              Mission Control / {selectedProject.name}
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10 text-[10px] font-bold text-muted-foreground">
                <Search className="w-3 h-3" />
                Search Console...
             </div>
             <MoreVertical className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        {/* Dashboard Body */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Sidebar - Projects */}
          <div className="w-48 xl:w-56 border-r border-white/5 bg-black/10 hidden md:flex flex-col p-4">
            <p className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-widest mb-4 px-2">Projects</p>
            <div className="space-y-1">
              {PROJECTS.map(project => (
                <button
                  key={project.id}
                  onClick={() => setSelectedProject(project)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 group/item ${
                    selectedProject.id === project.id 
                    ? 'bg-primary/10 border border-primary/20 text-foreground' 
                    : 'text-muted-foreground hover:bg-white/5'
                  }`}
                >
                  <span className="text-sm">{project.icon}</span>
                  <span className="text-xs font-bold truncate">{project.name}</span>
                  {selectedProject.id === project.id && (
                    <motion.div layoutId="activeInd" className="h-1 w-1 rounded-full bg-primary" />
                  )}
                </button>
              ))}
            </div>
            
            <div className="mt-auto p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/10">
               <p className="text-[10px] font-bold text-primary uppercase mb-1">Weekly Goal</p>
               <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '75%' }}
                    className="h-full bg-primary" 
                  />
               </div>
               <p className="text-[9px] text-muted-foreground mt-2 font-medium">12/16 Tasks completed</p>
            </div>
          </div>

          {/* Main Board - Tasks */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl md:text-2xl font-black tracking-tight">{selectedProject.name}</h2>
                <p className="text-xs text-muted-foreground mt-1">In progress • 4 members active</p>
              </div>
              <button className="p-2 rounded-xl bg-primary text-primary-foreground hover:scale-110 active:scale-95 transition-all shadow-lg shadow-primary/20">
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {tasks.map((task, idx) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={task.id}
                  onClick={() => toggleTask(task.id)}
                  className={`group/task flex items-center justify-between p-4 rounded-2xl border border-white/5 transition-all cursor-pointer ${
                    task.status === 'done' 
                    ? 'bg-emerald-500/5 border-emerald-500/20 opacity-60' 
                    : 'bg-white/5 hover:bg-white/10 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {task.status === 'done' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted-foreground group-hover/task:text-primary transition-colors" />
                    )}
                    <div>
                      <p className={`text-sm font-bold ${task.status === 'done' ? 'line-through text-muted-foreground' : ''}`}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-3 mt-1 text-[10px] font-medium text-muted-foreground">
                        <span className={`px-1.5 py-0.5 rounded-md ${
                          task.priority === 'High' ? 'bg-red-500/10 text-red-400' : 
                          task.priority === 'Medium' ? 'bg-amber-500/10 text-amber-400' : 
                          'bg-blue-500/10 text-blue-400'
                        }`}>
                          {task.priority}
                        </span>
                        <div className="flex items-center gap-1">
                          <Users className="w-2.5 h-2.5" />
                          {task.assignee}
                        </div>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover/task:opacity-100 transition-opacity" />
                </motion.div>
              ))}
            </div>
            
            {/* Project Sparkline Mockup */}
            <div className="mt-8 pt-8 border-t border-white/5 grid grid-cols-2 md:grid-cols-4 gap-4">
               {[
                 { label: 'Uptime', value: '99.9%', trend: '+0.2%' },
                 { label: 'Activity', value: 'High', trend: 'Live' },
                 { label: 'Sprint', value: '7', trend: 'Day 4' },
                 { label: 'Health', value: 'Good', trend: 'Optimal' },
               ].map((stat, i) => (
                 <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/5">
                    <p className="text-[9px] font-black uppercase tracking-tighter text-muted-foreground/60">{stat.label}</p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-black">{stat.value}</span>
                      <span className={`text-[8px] font-bold px-1 rounded ${
                        stat.trend === 'Live' ? 'bg-emerald-500 text-white animate-pulse' : 'text-primary'
                      }`}>{stat.trend}</span>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        </div>

        {/* Decorative Neon Accents */}
        <div className="absolute top-0 left-0 w-24 h-24 bg-purple-500/10 blur-[40px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-24 h-24 bg-cyan-500/10 blur-[40px] pointer-events-none" />
      </div>
    </div>
  )
}
