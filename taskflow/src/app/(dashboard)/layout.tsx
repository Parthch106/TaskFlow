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
import { FloatingAIChatbot } from '@/components/ui/platform/FloatingAIChatbot'
import { Header } from '@/components/dashboard/Header'
import { cn } from '@/lib/utils'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<any>(null)
  const [user, setUser] = useState<any>(null)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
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

  // Close mobile menu on navigation
  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [pathname])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const navItems = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Projects', href: '/dashboard/projects', icon: Folder },
    { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
    { name: 'AI Assistant', href: '/dashboard/ai-assistant', icon: Sparkles },
    { name: 'Feedback', href: '/dashboard/feedback', icon: MessageSquare },
    ...((profile?.role === 'admin' || profile?.role === 'manager') 
      ? [{ name: 'Monitoring', href: '/dashboard/monitoring', icon: Activity }] 
      : []),
    ...(profile?.role === 'admin' ? [{ name: 'Team', href: '/dashboard/team', icon: Users }] : []),
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ]

  const SidebarContent = () => (
    <>
      <div className="h-20 flex items-center px-6 border-b border-border bg-background/20 backdrop-blur-md">
        <Link href="/dashboard" className="flex items-center gap-2 group">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.9 }}
            className="h-6 w-6 rounded-lg bg-primary shadow-lg shadow-primary/30" 
          />
          <span className="text-xl font-black tracking-tight uppercase">
            TaskFlow
          </span>
        </Link>
        <button 
          onClick={() => setIsMobileMenuOpen(false)}
          className="lg:hidden ml-auto p-2 text-muted-foreground"
        >
          <X size={20} />
        </button>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-8 px-4 space-y-2">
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
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300",
                  isActive 
                    ? 'bg-primary text-primary-foreground shadow-xl shadow-primary/20' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                )}
              >
                <Icon className={cn(
                  "w-5 h-5 transition-colors duration-300",
                  isActive ? 'text-primary-foreground' : 'group-hover:text-primary'
                )} />
                <span className="text-sm font-black tracking-[0.05em] uppercase">{item.name}</span>
                {isActive && (
                  <motion.div 
                    layoutId="activeTabGlow"
                    className="absolute -left-1 w-1 h-6 bg-white rounded-r-full shadow-[0_0_10px_white]"
                  />
                )}
              </motion.div>
            </Link>
          )
        })}
      </nav>

      <div className="p-6 border-t border-border/50 space-y-4 bg-background/20 backdrop-blur-md">
        {profile && profile.role !== 'member' && (
           <div className="px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-xl flex items-center gap-2 mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-black uppercase text-primary tracking-[0.15em]">{profile.role} ACCESS</span>
           </div>
        )}

        <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-transparent hover:border-white/10 transition-all duration-300">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20 border border-primary/30 flex items-center justify-center text-primary font-black text-sm shadow-inner uppercase">
            {profile?.full_name?.charAt(0) || user?.email?.charAt(0) || '?'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-black text-foreground truncate uppercase tracking-widest">{profile?.full_name || 'MEMBER'}</p>
            <p className="text-[10px] text-muted-foreground truncate font-medium opacity-60 italic">{user?.email}</p>
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-all font-black text-xs uppercase tracking-widest"
        >
          <LogOut className="w-4 h-4" />
          <span>Terminate</span>
        </button>
      </div>
    </>
  )

  return (
    <div className="flex min-h-screen bg-background text-foreground transition-colors duration-300 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 border-r border-border bg-card/30 backdrop-blur-2xl flex-col items-stretch shrink-0">
        <SidebarContent />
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
              <SidebarContent />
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
        
        <div className="flex-1 overflow-y-auto p-4 md:p-10 relative">
          <PageTransition>
            {children}
          </PageTransition>
          
          <FloatingAIChatbot />
        </div>
      </main>
    </div>
  )
}
