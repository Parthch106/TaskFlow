'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  LayoutDashboard, 
  CheckSquare, 
  Folder, 
  Users, 
  Settings, 
  Sparkles,
  LogOut,
  Activity,
  ShieldCheck,
  MessageSquare,
  X
} from 'lucide-react'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { PageTransition } from '@/components/PageTransition'

import { Header } from '@/components/dashboard/Header'
import { cn } from '@/lib/utils'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { DashboardProvider, useDashboard } from '@/components/dashboard/DashboardProvider'
import { OnboardingTour } from '@/components/dashboard/OnboardingTour'

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const { profile, user, loading } = useDashboard()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()
  const supabase = createClient()

  // Close mobile menu on navigation
  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [pathname])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-primary/10 border-t-primary animate-spin" />
            <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-primary animate-pulse" />
          </div>
          <p className="text-xs font-black uppercase tracking-[0.3em] text-primary">Synthesizing Mission Profile</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground transition-colors duration-300 overflow-hidden">
      <OnboardingTour />
      
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 border-r border-border bg-card/30 backdrop-blur-2xl flex-col items-stretch shrink-0">
        <Sidebar profile={profile} user={user} handleLogout={handleLogout} />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[50] lg:hidden"
            />
            <motion.aside 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-72 bg-card z-[60] lg:hidden flex flex-col border-r border-border shadow-2xl"
            >
              <Sidebar profile={profile} user={user} handleLogout={handleLogout} onClose={() => setIsMobileMenuOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <Header 
          onMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
          isMobileMenuOpen={isMobileMenuOpen}
        />
        
        <div className="flex-1 overflow-y-auto p-4 md:p-10 relative custom-scrollbar">
          <PageTransition>
            {children}
          </PageTransition>
        </div>
      </main>
    </div>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardProvider>
      <DashboardLayoutContent>
        {children}
      </DashboardLayoutContent>
    </DashboardProvider>
  )
}
