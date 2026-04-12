'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Bell, Check, Trash2, ExternalLink, Inbox, Sparkles, MessageSquare, AlertCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface Notification {
  id: string
  type: string
  title: string
  description: string
  link?: string
  is_read: boolean
  created_at: string
}

import { useDashboard } from '@/components/dashboard/DashboardProvider'

export function NotificationHub() {
  const { user } = useDashboard()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const supabase = createClient()

  const fetchNotifications = useCallback(async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20)

    if (!error && data) {
      setNotifications(data as Notification[])
      setUnreadCount((data as Notification[]).filter((n: Notification) => !n.is_read).length)
    }
  }, [supabase])

  useEffect(() => {
    fetchNotifications()

    // Subscribe to new notifications
    const channel = supabase
      .channel('notifications_realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications'
        },
        () => {
          fetchNotifications()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, fetchNotifications])

  const markAsRead = async (id: string) => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)

    if (!error) {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
      setUnreadCount(prev => Math.max(0, prev - 1))
    }
  }

  const markAllAsRead = async () => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('is_read', false)

    if (!error) {
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
      setUnreadCount(0)
    }
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'TASK_ASSIGNED': return <Inbox className="text-blue-500" size={16} />
      case 'FEEDBACK_RECEIVED': return <MessageSquare className="text-purple-500" size={16} />
      case 'SYSTEM_UPDATE': return <Sparkles className="text-amber-500" size={16} />
      default: return <AlertCircle className="text-muted-foreground" size={16} />
    }
  }

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "p-3 rounded-2xl border transition-all group active:scale-95 relative",
          isOpen ? "bg-primary/10 border-primary text-primary" : "bg-muted/30 border-border/50 text-muted-foreground hover:text-primary hover:bg-primary/5"
        )}
      >
        <Bell size={20} className={cn(unreadCount > 0 && "animate-shake")} />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 w-4 h-4 bg-primary text-[8px] font-black text-white rounded-full flex items-center justify-center border-2 border-background animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-3 w-80 md:w-96 bg-background/90 backdrop-blur-2xl border border-border shadow-2xl rounded-3xl z-50 overflow-hidden flex flex-col max-h-[500px]"
            >
              {/* Header */}
              <div className="p-4 border-b border-border/50 flex items-center justify-between bg-muted/30">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                    <Sparkles size={14} className="text-primary" />
                    Tactical Intel
                  </h3>
                  <p className="text-[10px] text-muted-foreground font-bold">{unreadCount} unread signals</p>
                </div>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead}
                    className="text-[10px] font-black uppercase tracking-tighter text-primary hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* List */}
              <div className="overflow-y-auto custom-scrollbar flex-1">
                {notifications.length === 0 ? (
                  <div className="p-10 text-center">
                    <div className="w-12 h-12 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4 border border-border/50">
                      <Inbox className="text-muted-foreground opacity-20" size={24} />
                    </div>
                    <p className="text-xs font-bold text-muted-foreground">Dark mode active. No signals detected.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border/30">
                    {notifications.map((n) => (
                      <div 
                        key={n.id}
                        className={cn(
                          "p-4 transition-all hover:bg-muted/30 group relative",
                          !n.is_read && "bg-primary/5 border-l-2 border-primary"
                        )}
                      >
                        <div className="flex gap-3">
                          <div className={cn(
                            "w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border border-border/50",
                            !n.is_read ? "bg-background shadow-sm" : "bg-muted/20"
                          )}>
                            {getIcon(n.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-0.5">
                              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                                {n.type.replace(/_/g, ' ')}
                              </span>
                              <span className="text-[8px] font-bold text-muted-foreground tabular-nums">
                                {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                              </span>
                            </div>
                            <h4 className="text-xs font-bold mb-1 truncate">{n.title}</h4>
                            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{n.description}</p>
                            
                            {n.link && (
                              <Link 
                                href={n.link}
                                onClick={() => {
                                  markAsRead(n.id)
                                  setIsOpen(false)
                                }}
                                className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-black text-primary hover:gap-2 transition-all"
                              >
                                EXECUTE ACTION
                                <ExternalLink size={10} />
                              </Link>
                            )}
                          </div>
                        </div>

                        {!n.is_read && (
                          <button 
                            onClick={() => markAsRead(n.id)}
                            className="absolute top-4 right-4 p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-primary/10 hover:text-primary transition-all"
                            title="Mark as read"
                          >
                            <Check size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-3 bg-muted/50 border-t border-border/50 text-center">
                <button className="text-[10px] font-black uppercase text-muted-foreground hover:text-foreground transition-colors">
                  View Mission Archive
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
