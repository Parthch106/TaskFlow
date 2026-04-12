'use client'

import React, { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { ArrowRight, Loader2 } from 'lucide-react'
import { AuthChangeEvent, Session } from '@supabase/supabase-js'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface StartTrialButtonProps {
  className?: string
  children?: React.ReactNode
  variant?: 'primary' | 'outline' | 'ghost'
}

export function StartTrialButton({ className, children, variant = 'primary' }: StartTrialButtonProps) {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    // Initial fetch
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }
    getUser()

    // Listen for changes (e.g., login/logout in other tabs or components)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase.auth])

  const content = children || (
    <>
      Start mission <ArrowRight className="w-5 h-5" />
    </>
  )

  const baseStyles = "inline-flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
  const variants = {
    primary: "bg-primary text-primary-foreground shadow-2xl shadow-primary/30 hover:scale-[1.02]",
    outline: "border border-border hover:bg-muted text-foreground",
    ghost: "text-muted-foreground hover:text-foreground",
  }

  if (loading) {
    return (
      <button disabled className={cn(baseStyles, variants[variant], className)}>
        <Loader2 className="w-4 h-4 animate-spin" />
      </button>
    )
  }

  return (
    <Link 
      href={user ? "/dashboard" : "/signup"} 
      className={cn(baseStyles, variants[variant], className)}
    >
      {user && !children ? "Go to Dashboard" : content}
    </Link>
  )
}
