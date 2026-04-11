'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { motion } from 'framer-motion'
import { TiltCard } from '@/components/public/TiltCard'
import { ArrowRight, User, Mail, Lock, Zap } from 'lucide-react'
import Link from 'next/link'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setServerError('')
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    })
    setLoading(false)
    if (error) { setServerError(error.message); return }
    // Use window.location.href for a full refresh and cleaner redirect on Vercel
    window.location.href = '/dashboard'
  }

  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Elements (Non-blurry) */}
      <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-purple-500/5 rounded-full pointer-events-none" />
      <div className="absolute bottom-1/3 left-1/4 w-72 h-72 bg-cyan-500/5 rounded-full pointer-events-none" />

      <TiltCard className="w-full max-w-lg z-20" maxTilt={3}>
        <div className="relative p-1 w-full rounded-[2.5rem] bg-gradient-to-b from-white/20 to-transparent border border-white/20 shadow-2xl">
          <div className="bg-card rounded-[2.3rem] p-8 md:p-12 border border-white/5">
            <div className="mb-10 text-center">
              <Link href="/" className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-primary shadow-xl shadow-primary/20 mb-6 group transition-transform hover:scale-110">
                <Zap className="w-6 h-6 text-primary-foreground fill-current" />
              </Link>
              <h1 className="text-3xl font-black tracking-tight mb-3">Join the Fleet</h1>
              <p className="text-muted-foreground font-medium text-sm">
                Initialize your workspace and start delivering at scale.
              </p>
            </div>

            {serverError && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }} 
                animate={{ opacity: 1, y: 0 }}
                className="p-4 mb-8 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-xs font-bold text-center"
              >
                {serverError}
              </motion.div>
            )}
            
            <form onSubmit={onSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Full Name</label>
                <div className="relative group/field">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within/field:text-primary" />
                  <input 
                    type="text" 
                    value={fullName} 
                    onChange={e=>setFullName(e.target.value)} 
                    required 
                    placeholder="John Doe"
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white/10 outline-none transition-all placeholder:text-muted-foreground/30 font-medium" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Email Address</label>
                <div className="relative group/field">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within/field:text-primary" />
                  <input 
                    type="email" 
                    value={email} 
                    onChange={e=>setEmail(e.target.value)} 
                    required 
                    placeholder="name@company.com"
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white/10 outline-none transition-all placeholder:text-muted-foreground/30 font-medium" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70 ml-1">Password</label>
                <div className="relative group/field">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within/field:text-primary" />
                  <input 
                    type="password" 
                    value={password} 
                    onChange={e=>setPassword(e.target.value)} 
                    required 
                    placeholder="••••••••"
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white/10 outline-none transition-all placeholder:text-muted-foreground/30 font-medium" 
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading} 
                className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-black text-sm uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
              >
                {loading ? 'Creating Account...' : 'Get Started'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <p className="mt-8 text-center text-xs font-medium text-muted-foreground">
              Already have an account? <Link href="/login" className="text-primary font-bold hover:underline">Sign in instead</Link>
            </p>
          </div>
        </div>
      </TiltCard>
    </div>
  )
}
