'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  LayoutDashboard, 
  CheckSquare, 
  Folder, 
  Users, 
  Settings, 
  Sparkles,
  LogOut,
  Activity,
  ShieldCheck
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ThemeToggle } from '@/components/ThemeToggle'
import { PageTransition } from '@/components/PageTransition'
import { FloatingAIChatbot } from '@/components/ui/platform/FloatingAIChatbot'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<any>(null)
  const [user, setUser] = useState<any>(null)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function getProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUser(user)
        const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
        setProfile(data)
      }
    }
    getProfile()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const navItems = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Projects', href: '/dashboard/projects', icon: Folder },
    { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
    { name: 'AI Assistant', href: '/dashboard/ai-assistant', icon: Sparkles },
    ...((profile?.role === 'admin' || profile?.role === 'manager') 
      ? [{ name: 'Monitoring', href: '/dashboard/monitoring', icon: Activity }] 
      : []),
    ...(profile?.role === 'admin' ? [{ name: 'Team', href: '/dashboard/team', icon: Users }] : []),
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ]

  return (
    <div className="flex min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 border-r border-border bg-card/50 backdrop-blur-sm flex-col items-stretch shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.9 }}
              className="h-5 w-5 rounded bg-primary shadow-lg shadow-primary/20" 
            />
            <span className="text-lg font-bold tracking-tight">
              TaskFlow
            </span>
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link 
                key={item.name} 
                href={item.href} 
                className="block relative group"
              >
                <motion.div
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                    isActive 
                      ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-primary-foreground' : 'group-hover:text-primary transition-colors'}`} />
                  <span className="text-sm font-bold tracking-tight">{item.name}</span>
                  {isActive && (
                    <motion.div 
                      layoutId="activeTab"
                      className="absolute left-0 w-1 h-5 bg-white rounded-r-full"
                    />
                  )}
                </motion.div>
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t border-border/50 mt-auto space-y-2">
          {profile && profile.role !== 'member' && (
             <div className="px-3 py-1 mb-2 bg-primary/10 border border-primary/20 rounded-lg flex items-center gap-2">
                <ShieldCheck className="w-3 h-3 text-primary" />
                <span className="text-[10px] font-black uppercase text-primary tracking-widest">{profile.role} Access</span>
             </div>
          )}

          <motion.div 
            whileHover={{ y: -2 }}
            className="flex items-center gap-3 p-2 rounded-2xl bg-muted/20 border border-transparent hover:border-border/50 transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-xs uppercase">
              {profile?.full_name?.charAt(0) || user?.email?.charAt(0) || '?'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-foreground truncate">{profile?.full_name || 'Member'}</p>
              <p className="text-[10px] text-muted-foreground truncate">{user?.email}</p>
            </div>
          </motion.div>
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-all font-bold text-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 border-b border-border bg-background/50 backdrop-blur-md flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
             <LayoutDashboard className="w-4 h-4" />
             <span className="hidden sm:inline">Tactical Grid</span>
             <span className="sm:inline mx-1">/</span>
             <span className="text-foreground capitalize font-bold">Mission Control</span>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="h-8 w-8 rounded-full bg-muted border border-border overflow-hidden" />
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          <PageTransition>
            {children}
          </PageTransition>
          
          {/* Persistent AI Chatbot */}
          <FloatingAIChatbot />
        </div>
      </main>
    </div>
  )
}

