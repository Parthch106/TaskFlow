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
  ShieldCheck,
  MessageSquare,
  X,
  Zap
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SidebarProps {
  profile: any
  user: any
  handleLogout: () => Promise<void>
  onClose?: () => void
}

export function Sidebar({ profile, user, handleLogout, onClose }: SidebarProps) {
  const pathname = usePathname()

  const navItems = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Projects', href: '/dashboard/projects', icon: Folder },
    { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
    { name: 'AI Assistant', href: '/dashboard/ai-assistant', icon: Sparkles },
    { name: 'Feedback', href: '/dashboard/feedback', icon: MessageSquare },
    ...((profile?.role === 'admin' || profile?.role === 'manager') 
      ? [{ name: 'Monitoring', href: '/dashboard/monitoring', icon: Activity }] 
      : []),
    { name: 'Personnel', href: '/dashboard/team', icon: Users },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ]

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="h-20 flex items-center px-6 border-b border-border bg-background/20 backdrop-blur-md shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2 group">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.9 }}
            className="h-8 w-8 rounded-xl bg-primary shadow-lg shadow-primary/30 flex items-center justify-center" 
          >
            <Zap className="w-5 h-5 text-primary-foreground fill-current" />
          </motion.div>
          <span className="text-xl font-black tracking-tight uppercase">
            TaskFlow
          </span>
        </Link>
        {onClose && (
          <button 
            onClick={onClose}
            className="lg:hidden ml-auto p-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={20} />
          </button>
        )}
      </div>
      
      <nav id="sidebar-nav" className="flex-1 overflow-y-auto py-8 px-4 space-y-2 custom-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link 
              key={item.href} 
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
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </motion.div>
            </Link>
          )
        })}
      </nav>

      <div className="p-6 border-t border-border/50 space-y-4 bg-background/20 backdrop-blur-md shrink-0">
        {profile && profile.role !== 'member' && (
           <div className="px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-xl flex items-center gap-2 mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-black uppercase text-primary tracking-[0.15em]">{profile.role} ACCESS</span>
           </div>
        )}

        <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-transparent hover:border-white/10 transition-all duration-300">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20 border border-primary/30 flex items-center justify-center text-primary font-black text-sm shadow-inner uppercase overflow-hidden">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              profile?.full_name?.charAt(0) || user?.email?.charAt(0) || '?'
            )}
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
    </div>
  )
}
