'use client'

import React, { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User, 
  Mail, 
  Shield, 
  Save, 
  Loader2, 
  CheckCircle2,
  Settings as SettingsIcon,
  Bell,
  Monitor,
  Sparkles
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { NotificationSettings } from '@/components/dashboard/settings/NotificationSettings'
import { DisplaySettings } from '@/components/dashboard/settings/DisplaySettings'
import { cn } from '@/lib/utils'

import { useDashboard } from '@/components/dashboard/DashboardProvider'

export default function SettingsPage() {
  const { user, profile: contextProfile, loading: authLoading } = useDashboard()
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'display'>('profile')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<any>(null)
  const [fullName, setFullName] = useState('')
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  
  const supabase = createClient()
  const router = useRouter()

  const defaultPreferences = {
    notifications: {
      email: true,
      browser: true,
      slack: false,
      task_assignments: true,
      weekly_intel: true,
      system_updates: true
    },
    display: {
      theme: 'system',
      density: 'relaxed',
      reduced_motion: false,
      high_contrast: false
    }
  }

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login')
        return
      }
      
      if (contextProfile) {
        setProfile({
          ...contextProfile,
          preferences: contextProfile.preferences || defaultPreferences
        })
        setFullName(contextProfile.full_name || '')
      }
      setLoading(false)
    }
  }, [authLoading, user, contextProfile])

  const handlePreferenceUpdate = (section: string, field: string, value: any) => {
    setProfile((prev: any) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [section]: {
          ...(prev.preferences?.[section] || {}),
          [field]: value
        }
      }
    }))
  }

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!user) {
      setError('Personnel authentication required.')
      setSaving(false)
      return
    }
    
    setSaving(true)
    setSuccess(false)
    setError('')

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ 
        full_name: fullName,
        avatar_url: profile.avatar_url,
        preferences: profile.preferences
      })
      .eq('id', user.id)

    if (updateError) {
      setError(updateError.message)
    } else {
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
      router.refresh()
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  const tabs = [
    { id: 'profile', label: 'Profile Overview', icon: User },
    { id: 'notifications', label: 'Notification Hub', icon: Bell },
    { id: 'display', label: 'Display Matrix', icon: Monitor },
  ]

  return (
    <div className="w-full space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
            <SettingsIcon className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tighter text-foreground">Settings</h1>
            <p className="text-muted-foreground font-medium">Manage your tactical profile and workspace preferences.</p>
          </div>
        </div>
        
        <button 
          onClick={() => handleSave()}
          disabled={saving}
          className="group flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Synchronizing...' : 'Save Configuration'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Navigation Sidebar */}
        <div className="space-y-4">
          <div className="p-8 bg-card border border-border rounded-[2.5rem] space-y-6 shadow-2xl">
             <div className="flex flex-col items-center gap-4 py-2">
                <div className="w-24 h-24 rounded-[2.5rem] bg-gradient-to-br from-primary/20 to-purple-500/20 border-2 border-primary/30 flex items-center justify-center overflow-hidden shadow-2xl relative group">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  ) : (
                    <User className="w-10 h-10 text-primary opacity-50" />
                  )}
                  <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Sparkles className="text-white w-6 h-6" />
                  </div>
                </div>
                <div className="text-center">
                   <h3 className="font-black text-lg uppercase tracking-tight leading-none mb-1">{profile?.full_name || 'Anonymous Agent'}</h3>
                   <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest opacity-60">{profile?.role} Clearance</p>
                </div>
             </div>

             <div className="space-y-2 pt-6 border-t border-border/50">
                {tabs.map((tab) => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={cn(
                            "w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl font-bold text-sm transition-all relative group",
                            activeTab === tab.id 
                                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                        )}
                    >
                        <tab.icon className="w-4 h-4" /> 
                        {tab.label}
                        {activeTab === tab.id && (
                            <motion.div 
                                layoutId="activeTabGlow"
                                className="absolute -left-1 w-1 h-6 bg-white rounded-full shadow-[0_0_10px_white]"
                            />
                        )}
                    </button>
                ))}
             </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'profile' && (
                <div className="bg-card border border-border shadow-2xl rounded-[2.5rem] p-8 md:p-10 space-y-8">
                  <section className="space-y-6">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary">
                      <span className="h-1 w-1 rounded-full bg-primary" />
                      Personnel Credentials
                    </div>

                    <div className="space-y-4">
                      {/* Full Name */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Tactical Callsign</label>
                        <div className="relative group">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                          <input 
                            type="text" 
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full pl-12 pr-4 py-3.5 bg-muted/30 border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-bold text-sm"
                          />
                        </div>
                      </div>

                      {/* Avatar URL */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Visual Profiler Link</label>
                        <div className="relative group">
                          <Monitor className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                          <input 
                            type="text" 
                            value={profile?.avatar_url || ''}
                            onChange={(e) => setProfile({...profile, avatar_url: e.target.value})}
                            className="w-full pl-12 pr-4 py-3.5 bg-muted/30 border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-bold text-sm"
                          />
                        </div>
                      </div>

                      {/* Email (Read Only) */}
                      <div className="space-y-1.5 opacity-60">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">System Uplink</label>
                        <div className="relative group">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <input 
                            type="email" 
                            value={user?.email || ''} 
                            readOnly 
                            className="w-full pl-12 pr-4 py-3.5 bg-muted/10 border border-border rounded-2xl font-bold text-sm cursor-not-allowed"
                          />
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="space-y-6 pt-6 border-t border-border/50">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary">
                      <span className="h-1 w-1 rounded-full bg-primary" />
                      Authorization Status
                    </div>
                    
                    <div className="flex items-center gap-4 p-5 bg-muted/30 border border-border rounded-[1.8rem]">
                      <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                        <Shield className="w-5 h-5 text-primary" />
                      </div>
                      <div className="text-left">
                        <h3 className="text-sm font-black uppercase tracking-widest text-foreground">{profile?.role || 'Member'}</h3>
                        <p className="text-[10px] text-muted-foreground font-medium">Clearance Level Verified • Stable connection</p>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="bg-card border border-border shadow-2xl rounded-[2.5rem] p-8 md:p-10 min-h-[500px]">
                    <NotificationSettings 
                        preferences={profile.preferences} 
                        onUpdate={handlePreferenceUpdate} 
                    />
                </div>
              )}

              {activeTab === 'display' && (
                <div className="bg-card border border-border shadow-2xl rounded-[2.5rem] p-8 md:p-10 min-h-[500px]">
                    <DisplaySettings 
                        preferences={profile.preferences} 
                        onUpdate={handlePreferenceUpdate} 
                    />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {success && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 flex items-center justify-center gap-2 p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-500 text-sm font-bold shadow-lg shadow-emerald-500/5"
            >
              <CheckCircle2 className="w-4 h-4" /> Configuration Synchronized Successfully
            </motion.div>
          )}

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-5 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-xs font-bold text-center"
            >
              {error}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}

