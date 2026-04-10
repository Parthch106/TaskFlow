'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { 
  MessageSquare, 
  Plus, 
  X, 
  Star, 
  User, 
  Calendar, 
  ThumbsUp, 
  TrendingUp, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Filter, 
  ArrowUpDown, 
  Target, 
  AlertTriangle,
  Loader2,
  Search,
  Send
} from 'lucide-react'

import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/platform/Badge'
import { Button } from '@/components/ui/platform/Button'
import { Card } from '@/components/ui/platform/Card'
import { Modal } from '@/components/ui/platform/Modal'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface UserProfile {
  id: string
  full_name: string
  role: string
  avatar_url?: string
}

interface Feedback {
  id: string
  reviewer_id: string
  recipient_id: string
  project_id?: string
  task_id?: string
  feedback_type: 'WEEKLY' | 'PROJECT' | 'MID_TERM' | 'FINAL' | 'MANAGER_REVIEW' | 'TASK'
  task_status?: string
  rating: number
  comments: string
  strengths?: string
  areas_for_improvement?: string
  is_read: boolean
  read_at?: string
  created_at: string
  reviewer: { id: string, full_name: string, role: string }
  recipient: { id: string, full_name: string, role: string }
  task?: { id: string, title: string, status: string }
  project?: { id: string, name: string }
}

export default function FeedbackPage() {
  const supabase = createClient()
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [feedback, setFeedback] = useState<Feedback[]>([])
  const [profiles, setProfiles] = useState<UserProfile[]>([])
  const [projects, setProjects] = useState<any[]>([])
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [activeTab, setActiveTab] = useState<'received' | 'given'>('received')
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'rating'>('newest')

  // Form state
  const [formData, setFormData] = useState({
    recipient_id: '',
    project_id: '',
    task_id: '',
    feedback_type: 'WEEKLY',
    task_status: '',
    rating: 5,
    comments: '',
    strengths: '',
    areas_for_improvement: ''
  })

  const [apiError, setApiError] = useState<{ message: string, details?: string } | null>(null)

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profile, error: profileErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      
      if (profileErr) {
          console.error('Error fetching profile:', profileErr)
          return
      }

      setUserProfile(profile)
      if (profile?.role === 'admin' || profile?.role === 'manager') {
          setActiveTab('given')
      }
      
      fetchFeedback()
      fetchFormData()
    }
    init()
  }, [])

  async function fetchFeedback() {
    setLoading(true)
    setApiError(null)
    try {
      const res = await fetch('/api/feedback')
      const result = await res.json()
      if (!res.ok) {
          setApiError({ message: result.error, details: result.details })
          return
      }
      if (result.data) setFeedback(result.data)
    } catch (error) {
      console.error('Error fetching feedback:', error)
      setApiError({ message: 'Network Error', details: 'Failed to communicate with feedback sectors.' })
    } finally {
      setLoading(false)
    }
  }

  async function fetchFormData() {
    try {
        const { data: profs } = await supabase.from('profiles').select('id, full_name, role').order('full_name')
        const { data: projs } = await supabase.from('projects').select('id, name').order('name')
        const { data: tsks } = await supabase.from('tasks').select('id, title, status').order('title')
        
        if (profs) setProfiles(profs)
        if (projs) setProjects(projs)
        if (tsks) setTasks(tsks)
    } catch (err) {
        console.error('Error fetching form data:', err)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.recipient_id) {
        alert('Tactical Error: No target agent selected.')
        return
    }
    setSubmitting(true)
    setApiError(null)
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
           ...formData,
           project_id: formData.project_id || null,
           task_id: formData.task_id || null,
           task_status: formData.task_status || null
        })
      })
      const result = await res.json()
      if (!res.ok) {
          setApiError({ 
            message: result.error, 
            details: typeof result.details === 'string' ? result.details : JSON.stringify(result.details, null, 2) 
          })
          return
      }
      setShowModal(false)
      setFormData({
        recipient_id: '',
        project_id: '',
        task_id: '',
        feedback_type: 'WEEKLY',
        task_status: '',
        rating: 5,
        comments: '',
        strengths: '',
        areas_for_improvement: ''
      })
      fetchFeedback()
    } catch (error) {
      console.error('Error submitting feedback:', error)
      setApiError({ message: 'Deployment Failed', details: 'Check network command link.' })
    } finally {
      setSubmitting(false)
    }
  }


  const markAsRead = async (id: string) => {
    try {
      await fetch(`/api/feedback/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_read: true })
      })
      setFeedback(prev => prev.map(f => f.id === id ? { ...f, is_read: true } : f))
    } catch (error) {
      console.error('Error marking as read:', error)
    }
  }

  const filteredFeedback = useMemo(() => {
    let result = feedback.filter(f => {
      const isCorrectTab = activeTab === 'given' 
        ? f.reviewer_id === userProfile?.id 
        : f.recipient_id === userProfile?.id
      
      const matchesSearch = f.comments.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           f.recipient?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           f.reviewer?.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesType = typeFilter === 'all' || f.feedback_type === typeFilter
      
      return isCorrectTab && matchesSearch && matchesType
    })

    if (sortBy === 'newest') result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    else if (sortBy === 'oldest') result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    else if (sortBy === 'rating') result.sort((a, b) => b.rating - a.rating)

    return result
  }, [feedback, activeTab, searchQuery, typeFilter, sortBy, userProfile])

  const getFeedbackTypeBadge = (type: string) => {
    switch(type) {
      case 'WEEKLY': return <Badge variant="purple" withDot>Weekly</Badge>
      case 'PROJECT': return <Badge variant="info" withDot>Project</Badge>
      case 'TASK': return <Badge variant="success" withDot>Task</Badge>
      case 'FINAL': return <Badge variant="danger" withDot>Final</Badge>
      case 'MANAGER_REVIEW': return <Badge variant="indigo" withDot>Review</Badge>
      default: return <Badge variant="default">{type}</Badge>
    }
  }

  return (
    <div className="w-full space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-foreground mb-2">FEEDBACK Center</h1>
          <p className="text-muted-foreground font-medium italic">High-precision performance evaluation grid.</p>
        </div>
        
        {['admin', 'manager'].includes(userProfile?.role || '') && (
          <Button 
            onClick={() => setShowModal(true)}
            gradient="purple"
            icon={<Plus className="w-4 h-4" />}
          >
            Deploy Feedback
          </Button>
        )}

      </div>
      
      {apiError && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="p-6 bg-red-500/10 border border-red-500/30 rounded-[2rem] flex flex-col gap-2"
        >
          <div className="flex items-center gap-3 text-red-500">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span className="font-bold uppercase tracking-widest text-sm">{apiError.message}</span>
          </div>
          {apiError.details && (
            <p className="text-xs font-mono text-red-500/70 ml-8 break-all">{apiError.details}</p>
          )}
        </motion.div>
      )}

      {/* Stats/Tabs */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card 
          onClick={() => setActiveTab('received')}
          className={cn("transition-all cursor-pointer", activeTab === 'received' ? "border-primary/50 shadow-lg shadow-primary/10" : "opacity-60 grayscale-[50%]")}
          variant={activeTab === 'received' ? 'gradient' : 'outlined'}
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-2xl">
              <TrendingUp className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Received Intel</p>
              <h3 className="text-2xl font-black">{feedback.filter(f => f.recipient_id === userProfile?.id).length} Entries</h3>
            </div>
          </div>
        </Card>

        <Card 
          onClick={() => setActiveTab('given')}
          className={cn("transition-all cursor-pointer", activeTab === 'given' ? "border-purple-500/50 shadow-lg shadow-purple-500/10" : "opacity-60 grayscale-[50%]")}
          variant={activeTab === 'given' ? 'gradient' : 'outlined'}
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-500/10 rounded-2xl">
              <Plus className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Dispatched Review</p>
              <h3 className="text-2xl font-black">{feedback.filter(f => f.reviewer_id === userProfile?.id).length} Entries</h3>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 bg-card/30 backdrop-blur-md p-4 rounded-[2rem] border border-border/50">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search tactical feedback..."
            className="w-full pl-12 pr-4 py-3 bg-background/50 border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none transition-all font-bold text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <select 
          className="bg-background/50 border border-border rounded-2xl px-4 py-3 font-bold text-sm outline-none focus:ring-2 focus:ring-primary/20"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">All Operations</option>
          <option value="WEEKLY">Weekly</option>
          <option value="PROJECT">Project</option>
          <option value="TASK">Task</option>
          <option value="MANAGER_REVIEW">Review</option>
        </select>

        <select 
          className="bg-background/50 border border-border rounded-2xl px-4 py-3 font-bold text-sm outline-none focus:ring-2 focus:ring-primary/20"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
        >
          <option value="newest">Latest First</option>
          <option value="oldest">Historical</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* Main List */}
      <div className="space-y-6 relative">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
            <p className="text-muted-foreground font-black uppercase tracking-widest text-xs">Scanning Grid...</p>
          </div>
        ) : filteredFeedback.length === 0 ? (
          <div className="text-center py-20 bg-card/20 rounded-[3rem] border border-dashed border-border">
            <p className="text-muted-foreground font-bold italic">No tactical data found in this sector.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredFeedback.map((item, idx) => (
                <motion.div
                  layout
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onMouseEnter={() => !item.is_read && activeTab === 'received' && markAsRead(item.id)}
                >
                  <Card 
                    className={cn("group", !item.is_read && activeTab === 'received' && "border-primary/40")}
                  >

                    <div className="flex flex-col md:flex-row gap-8">
                      <div className="flex flex-col items-center gap-4">
                         <div className="w-16 h-16 rounded-[1.5rem] bg-gradient-to-br from-primary/20 to-transparent border border-border flex items-center justify-center text-2xl font-black text-primary">
                            {(activeTab === 'given' ? item.recipient?.full_name : item.reviewer?.full_name)?.charAt(0) || '?'}
                         </div>
                         <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className={cn("w-3 h-3", i < item.rating ? "text-amber-500 fill-amber-500" : "text-muted-foreground/20")} />
                            ))}
                         </div>
                      </div>

                      <div className="flex-1 space-y-4">
                         <div className="flex items-start justify-between">
                            <div>
                               <div className="flex items-center gap-3 mb-1">
                                  <h4 className="font-black text-lg tracking-tight">
                                    {activeTab === 'given' ? item.recipient?.full_name : item.reviewer?.full_name}
                                  </h4>
                                  {getFeedbackTypeBadge(item.feedback_type)}
                                  {!item.is_read && activeTab === 'received' && (
                                    <Badge variant="purple" pulse size="sm">New</Badge>
                                  )}
                               </div>
                               <p className="text-xs text-muted-foreground font-mono opacity-60">
                                 {new Date(item.created_at).toLocaleString()}
                               </p>
                            </div>
                         </div>

                         <div className="bg-card/30 backdrop-blur-md border border-border shadow-2xl rounded-[2.5rem] overflow-hidden relative">
                            <p className="text-sm font-medium leading-relaxed italic text-foreground/90">
                              "{item.comments}"
                            </p>
                         </div>

                         {(item.strengths || item.areas_for_improvement) && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               {item.strengths && (
                                 <div className="flex gap-3 items-start p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
                                    <ThumbsUp className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                    <p className="text-xs font-bold text-emerald-600/80">{item.strengths}</p>
                                 </div>
                               )}
                               {item.areas_for_improvement && (
                                 <div className="flex gap-3 items-start p-3 bg-amber-500/5 rounded-xl border border-amber-500/10">
                                    <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                    <p className="text-xs font-bold text-amber-600/80">{item.areas_for_improvement}</p>
                                 </div>
                               )}
                            </div>
                         )}

                         {(item.project || item.task) && (
                            <div className="flex items-center gap-4 pt-2 border-t border-border/10">
                               {item.project && (
                                 <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                    <Target className="w-3 h-3" /> {item.project.name}
                                 </div>
                               )}
                               {item.task && (
                                 <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                    <CheckCircle className="w-3 h-3" /> {item.task.title}
                                 </div>
                               )}
                            </div>
                         )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Modal Form */}
      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)}
        title="Deploy Precision Feedback"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Target Agent</label>
              <select 
                required
                className="w-full px-4 py-3.5 bg-muted/30 border border-border rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 font-bold text-sm"
                value={formData.recipient_id}
                onChange={e => setFormData({...formData, recipient_id: e.target.value})}
              >
                <option value="">Select Personnel...</option>
                {profiles.map(p => (
                  <option key={p.id} value={p.id}>{p.full_name} ({p.role})</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Op Type</label>
              <select 
                className="w-full px-4 py-3.5 bg-muted/30 border border-border rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 font-bold text-sm"
                value={formData.feedback_type}
                onChange={e => setFormData({...formData, feedback_type: e.target.value})}
              >
                <option value="WEEKLY">Weekly Check-in</option>
                <option value="PROJECT">Project Review</option>
                <option value="TASK">Task Specific</option>
                <option value="MANAGER_REVIEW">Review Hub</option>
                <option value="MID_TERM">Mid-term</option>
                <option value="FINAL">Final Op</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Context Project</label>
              <select 
                className="w-full px-4 py-3.5 bg-muted/30 border border-border rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 font-bold text-sm"
                value={formData.project_id}
                onChange={e => setFormData({...formData, project_id: e.target.value})}
              >
                <option value="">N/A</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Associated Task</label>
              <select 
                className="w-full px-4 py-3.5 bg-muted/30 border border-border rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 font-bold text-sm"
                value={formData.task_id}
                onChange={e => setFormData({...formData, task_id: e.target.value})}
              >
                <option value="">N/A</option>
                {tasks.map(t => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
             <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Tactical Rating</label>
             <div className="flex items-center justify-between p-4 bg-muted/30 border border-border rounded-2xl">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setFormData({...formData, rating: s})}
                    className="p-1 transition-all hover:scale-125"
                  >
                    <Star className={cn("w-8 h-8", s <= formData.rating ? "text-amber-500 fill-amber-500" : "text-muted-foreground/20")} />
                  </button>
                ))}
                <span className="text-xl font-black text-primary ml-4">{formData.rating}/5</span>
             </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Detailed Findings</label>
            <textarea 
              required
              rows={4}
              className="w-full px-4 py-3.5 bg-muted/30 border border-border rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 font-bold text-sm resize-none"
              placeholder="Detailed operational breakdown..."
              value={formData.comments}
              onChange={e => setFormData({...formData, comments: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-1.5">
               <label className="text-[10px] font-black uppercase tracking-widest text-emerald-500 ml-1">Key Strengths</label>
               <input 
                 className="w-full px-4 py-2 bg-emerald-500/5 border border-emerald-500/10 rounded-xl outline-none font-bold text-xs"
                 value={formData.strengths}
                 onChange={e => setFormData({...formData, strengths: e.target.value})}
               />
             </div>
             <div className="space-y-1.5">
               <label className="text-[10px] font-black uppercase tracking-widest text-amber-500 ml-1">Drift Vectors</label>
               <input 
                 className="w-full px-4 py-2 bg-amber-500/5 border border-amber-500/10 rounded-xl outline-none font-bold text-xs"
                 value={formData.areas_for_improvement}
                 onChange={e => setFormData({...formData, areas_for_improvement: e.target.value})}
               />
             </div>
          </div>

          <button 
            type="submit" 
            disabled={submitting}
            className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {submitting ? 'Transmitting...' : 'Dispatch Review'}
          </button>
        </form>
      </Modal>
    </div>
  )
}
