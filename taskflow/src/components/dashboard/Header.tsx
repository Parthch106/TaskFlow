'use client'

import React, { useState, useEffect } from 'react'
import { 
  Search, 
  Bell, 
  User, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  LayoutDashboard, 
  ChevronRight,
  ShieldCheck,
  Activity,
  Sparkles
} from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { ThemeToggle } from '@/components/ThemeToggle'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface HeaderProps {
  onMenuToggle: () => void
  isMobileMenuOpen: boolean
}

export function Header({ onMenuToggle, isMobileMenuOpen }: HeaderProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [isSearchFocused, setIsSearchFocused] = useState(false)

  useEffect(() => {
    async function getData() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUser(user)
        const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
        setProfile(data)
        
        // Fetch unread count
        const res = await fetch('/api/feedback/unread')
        const result = await res.json()
        setUnreadCount(result.unread_count || 0)
      }
    }
    getData()
    
    // Refresh unread count periodically or on focus
    const interval = setInterval(getData, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  // Generate dynamic breadcrumbs
  const getBreadcrumbs = () => {
    const segments = pathname.split('/').filter(Boolean)
    return segments.map((segment, idx) => {
      const href = `/${segments.slice(0, idx + 1).join('/')}`
      const isLast = idx === segments.length - 1
      const name = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ')
      
      return { name, href, isLast }
    })
  }

  const breadcrumbs = getBreadcrumbs()

  return (
    <header className="h-20 border-b border-border bg-background/50 backdrop-blur-xl flex items-center justify-between px-6 md:px-10 shrink-0 sticky top-0 z-40 transition-all duration-500">
      {/* Dynamic Breadcrumbs & Mobile Trigger */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuToggle}
          className="lg:hidden p-2.5 rounded-2xl bg-muted/50 border border-border text-muted-foreground hover:text-foreground transition-all active:scale-95"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs font-bold tracking-widest text-muted-foreground uppercase">
          <LayoutDashboard className="w-3.5 h-3.5" />
          <ChevronRight className="w-3 h-3 opacity-30" />
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.href}>
              <Link 
                href={crumb.href}
                className={cn(
                  "hover:text-primary transition-colors",
                  crumb.isLast ? "text-foreground font-black" : "opacity-60"
                )}
              >
                {crumb.name}
              </Link>
              {!crumb.isLast && <ChevronRight className="w-3 h-3 opacity-30" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Center Search - Command Center Style */}
      <div className="hidden md:flex flex-1 max-w-md mx-8">
        <div className={cn(
          "relative w-full group transition-all duration-500",
          isSearchFocused ? "scale-[1.02]" : "scale-100"
        )}>
          <Search className={cn(
            "absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-300",
            isSearchFocused ? "text-primary" : "text-muted-foreground"
          )} />
          <input 
            type="text"
            placeholder="Tactical Search (Ctrl+K)"
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            className="w-full pl-12 pr-12 py-3 bg-muted/30 border border-border/50 rounded-2xl focus:bg-background/80 focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-xs tracking-wider placeholder:opacity-50"
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-md border border-border bg-background text-[10px] font-black opacity-40">
            K
          </div>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 md:gap-4">
        <ThemeToggle />
        
        {/* Notifications */}
        <div className="relative">
          <button className="p-3 rounded-2xl bg-muted/30 border border-border/50 text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all group active:scale-95">
            <Bell size={20} className="group-hover:animate-shake" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-4 h-4 bg-primary text-[8px] font-black text-white rounded-full flex items-center justify-center border-2 border-background animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* User Profile Command Menu */}
        <div className="relative">
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className={cn(
              "flex items-center gap-3 pl-1 pr-3 py-1 rounded-2xl border transition-all duration-300",
              isProfileOpen ? "border-primary bg-primary/5 shadow-lg shadow-primary/10" : "border-border/50 bg-muted/30 hover:border-border"
            )}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary via-purple-500 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-xl border border-white/10 uppercase overflow-hidden">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                profile?.full_name?.charAt(0) || user?.email?.charAt(0) || '?'
              )}
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-[10px] font-black text-foreground uppercase tracking-widest leading-none mb-1">
                {profile?.full_name || 'Anonymous Agent'}
              </p>
              <div className="flex items-center gap-1 opacity-60">
                <ShieldCheck size={10} className="text-primary" />
                <span className="text-[8px] font-black uppercase tracking-widest">{profile?.role || 'Guest'}</span>
              </div>
            </div>
          </motion.button>

          <AnimatePresence>
            {isProfileOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-3 w-64 bg-background/80 backdrop-blur-2xl border border-border rounded-3xl p-3 shadow-2xl z-50 overflow-hidden"
                >
                  <div className="p-4 bg-muted/50 rounded-2xl border border-border/50 mb-2">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1">Authenticated Account</p>
                    <p className="text-sm font-bold truncate">{user?.email}</p>
                  </div>

                  <div className="space-y-1">
                    <Link href="/dashboard/settings" onClick={() => setIsProfileOpen(false)}>
                      <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-primary/10 hover:text-primary transition-all text-sm font-bold text-muted-foreground group">
                        <Settings size={18} className="group-hover:rotate-45 transition-transform" />
                        Command Settings
                      </button>
                    </Link>
                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-primary/10 hover:text-primary transition-all text-sm font-bold text-muted-foreground group">
                      <User size={18} className="group-hover:scale-110 transition-transform" />
                      Tactical Profile
                    </button>
                  </div>

                  <div className="my-2 border-t border-border/50 h-px mx-2" />

                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 hover:text-red-500 transition-all text-sm font-bold text-muted-foreground group"
                  >
                    <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
                    Terminate Session
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
