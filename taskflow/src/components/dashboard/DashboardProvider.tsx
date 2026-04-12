'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User, AuthChangeEvent, Session } from '@supabase/supabase-js'

interface DashboardContextType {
  user: User | null
  profile: any
  loading: boolean
  refreshProfile: () => Promise<void>
  completeTour: () => Promise<void>
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined)

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  async function completeTour() {
    if (!user) return
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ has_completed_tour: true })
        .eq('id', user.id)
      
      if (!error) {
        setProfile((prev: any) => ({ ...prev, has_completed_tour: true }))
      }
    } catch (err) {
      console.error('Error completing tour:', err)
    }
  }

  async function fetchAuthData() {
    try {
      setLoading(true)
      const { data: { user: authUser } } = await supabase.auth.getUser()
      
      setUser(authUser)
      if (authUser) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single()
        
        setProfile(profileData)
      } else {
        setProfile(null)
      }
    } catch (err) {
      console.error('Error fetching dashboard auth data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAuthData()
    
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event: AuthChangeEvent, session: Session | null) => {
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        fetchAuthData()
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        setProfile(null)
        setLoading(false)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return (
    <DashboardContext.Provider value={{ user, profile, loading, refreshProfile: fetchAuthData, completeTour }}>
      {children}
    </DashboardContext.Provider>
  )
}

export function useDashboard() {
  const context = useContext(DashboardContext)
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider')
  }
  return context
}
