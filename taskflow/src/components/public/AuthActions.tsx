'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LogOut, LayoutDashboard } from 'lucide-react'
import { AuthChangeEvent, Session } from '@supabase/supabase-js'

export function AuthActions() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }
    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      setUser(session?.user || null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) return <div className="h-9 w-24 animate-pulse bg-muted rounded-md" />

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <Link 
          href="/dashboard" 
          className="flex items-center gap-2 text-sm font-bold text-primary bg-primary/10 px-4 py-2 rounded-xl transition-all hover:bg-primary/20"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Dashboard</span>
        </Link>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-red-500 transition-colors px-2 py-2"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3">
      <Link 
        href="/login" 
        className="hidden sm:block text-sm font-bold text-muted-foreground hover:text-foreground transition-colors"
      >
        Sign In
      </Link>
      <Link 
        href="/signup" 
        className="text-sm font-bold bg-primary text-primary-foreground hover:opacity-90 px-6 py-2.5 rounded-xl shadow-xl shadow-primary/20 transition-all active:scale-95"
      >
        Join TaskFlow
      </Link>
    </div>
  )
}
