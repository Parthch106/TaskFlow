'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { motion } from 'framer-motion'
import { TiltCard } from '@/components/public/TiltCard'
import { ArrowRight, Mail, Lock, Zap } from 'lucide-react'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setServerError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) { 
      console.error('DEBUG: Login Error Full Object:', JSON.stringify(error, null, 2))
      setServerError(`Auth Failure: ${error.message}${error.status ? ` (Status: ${error.status})` : ''}`)
      return 
    }
    // Use window.location.href for a full refresh and cleaner redirect on Vercel
    window.location.href = '/dashboard'
  }

  async function signInWithGitHub() {
    await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: `${window.location.origin}/auth/callback` }
    })
  }

  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Elements (Non-blurry) */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-500/5 rounded-full pointer-events-none" />

      <TiltCard className="w-full max-w-lg z-20" maxTilt={3}>
        <div className="relative p-1 w-full rounded-[2.5rem] bg-gradient-to-b from-white/20 to-transparent border border-white/20 shadow-2xl">
          <div className="bg-card rounded-[2.3rem] p-8 md:p-12 border border-white/5">
            <div className="mb-10 text-center">
              <Link href="/" className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-primary shadow-xl shadow-primary/20 mb-6 group transition-transform hover:scale-110">
                <Zap className="w-6 h-6 text-primary-foreground fill-current" />
              </Link>
              <h1 className="text-3xl font-black tracking-tight mb-3">Welcome Back</h1>
              <p className="text-muted-foreground font-medium text-sm">
                Enter your credentials to access your mission control.
              </p>
            </div>

            {serverError && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }} 
                animate={{ opacity: 1, y: 0 }}
                className="p-4 mb-8 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-xs font-bold text-center flex items-center justify-center gap-2"
              >
                {serverError}
              </motion.div>
            )}
            
            <form onSubmit={onSubmit} className="space-y-6">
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
                <div className="flex justify-between items-center ml-1">
                  <label className="text-xs font-black uppercase tracking-widest text-muted-foreground/70">Password</label>
                  <Link href="#" className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline">Forgot?</Link>
                </div>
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
                {loading ? 'Authenticating...' : 'Sign In'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="my-10 flex items-center gap-4 text-muted-foreground/20">
              <div className="flex-1 h-[1px] bg-white/5" />
              <span className="text-[10px] font-black uppercase tracking-widest whitespace-nowrap">Secure Gateway</span>
              <div className="flex-1 h-[1px] bg-white/5" />
            </div>

            <button 
              onClick={signInWithGitHub} 
              className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-3 group"
            >
              <svg 
                viewBox="0 0 24 24" 
                className="w-5 h-5 fill-current group-hover:scale-110 transition-transform" 
                aria-hidden="true"
              >
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.042-1.416-4.042-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              Continue with GitHub
            </button>

            <p className="mt-8 text-center text-xs font-medium text-muted-foreground">
              Don't have an account? <Link href="/signup" className="text-primary font-bold hover:underline">Create one free</Link>
            </p>
          </div>
        </div>
      </TiltCard>
    </div>
  )
}
