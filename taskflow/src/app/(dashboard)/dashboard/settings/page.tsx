'use client'

import React, { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { motion } from 'framer-motion'
import { 
  User, 
  Mail, 
  Shield, 
  Save, 
  Loader2, 
  CheckCircle2,
  Settings as SettingsIcon,
  Bell,
  Monitor
} from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<any>(null)
  const [user, setUser] = useState<any>(null)
  const [fullName, setFullName] = useState('')
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    async function getData() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)
      
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      
      if (data) {
        setProfile(data)
        setFullName(data.full_name || '')
      }
      setLoading(false)
    }
    getData()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSuccess(false)
    setError('')

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ 
        full_name: fullName,
        updated_at: new Date().toISOString()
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

  return (
    <div className="w-full space-y-8">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
          <SettingsIcon className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-foreground">Settings</h1>
          <p className="text-muted-foreground font-medium">Manage your tactical profile and workspace preferences.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Navigation Sidebar */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-2"
        >
          <button className="w-full flex items-center gap-3 px-4 py-3 bg-primary text-primary-foreground rounded-2xl font-bold text-sm transition-all shadow-lg shadow-primary/20">
            <User className="w-4 h-4" /> Profile Details
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-3 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-2xl font-bold text-sm transition-all">
            <Bell className="w-4 h-4" /> Notifications
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-3 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-2xl font-bold text-sm transition-all">
            <Monitor className="w-4 h-4" /> Display Appearance
          </button>
        </motion.div>

        {/* Main Content */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 space-y-6"
        >
          <form onSubmit={handleSave} className="bg-card border border-border shadow-2xl rounded-[2.5rem] overflow-hidden">

            <div className="p-8 md:p-10 space-y-8">
              <section className="space-y-6">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary">
                  <span className="h-1 w-1 rounded-full bg-primary" />
                  Account Identity
                </div>

                <div className="space-y-4">
                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Full Name</label>
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                      <input 
                        type="text" 
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Commander John Doe"
                        className="w-full pl-12 pr-4 py-3.5 bg-muted/30 border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-bold text-sm"
                      />
                    </div>
                  </div>

                  {/* Email (Read Only) */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Email Address</label>
                    <div className="relative group opacity-60">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input 
                        type="email" 
                        value={user?.email || ''} 
                        readOnly 
                        className="w-full pl-12 pr-4 py-3.5 bg-muted/10 border border-border rounded-2xl focus:outline-none font-bold text-sm cursor-not-allowed"
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground/50 ml-1 font-medium italic">Contact system admin to update email.</p>
                  </div>
                </div>
              </section>

              <section className="space-y-6 pt-6 border-t border-border/50">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary">
                  <span className="h-1 w-1 rounded-full bg-primary" />
                  Access Level
                </div>
                
                <div className="flex items-center gap-4 p-4 bg-muted/30 border border-border rounded-2xl">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                    <Shield className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-foreground">{profile?.role || 'Member'}</h3>
                    <p className="text-xs text-muted-foreground font-medium">Standard operational clearance.</p>
                  </div>
                </div>
              </section>

              {error && (
                <p className="text-xs font-bold text-red-500 bg-red-500/10 p-3 rounded-xl border border-red-500/20 text-center">
                  {error}
                </p>
              )}

              <button 
                type="submit" 
                disabled={saving}
                className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Updating Security Clearence...' : 'Update Settings'}
              </button>
            </div>
          </form>

          {success && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-center gap-2 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-500 text-sm font-bold"
            >
              <CheckCircle2 className="w-4 h-4" /> Profile Synchronized Successfully
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

