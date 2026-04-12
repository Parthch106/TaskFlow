'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, 
  ChevronRight, 
  Sparkles, 
  Target, 
  Zap, 
  ShieldCheck, 
  User,
  ArrowRight
} from 'lucide-react'
import { useDashboard } from './DashboardProvider'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

interface TourStep {
  id: string
  title: string
  description: string
  targetId: string | null
  icon: any
  actionLabel?: string
  actionHref?: string
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    title: 'Welcome Operative',
    description: 'Welcome to the TaskFlow Mission Control. This is where high-level architectural strategy meets tactical execution.',
    targetId: null,
    icon: Sparkles
  },
  {
    id: 'sidebar',
    title: 'Strategic Navigation',
    description: 'Use the Command Sidebar to toggle between Tactical Intelligence, Project Archives, and Personnel Personnel files.',
    targetId: 'sidebar-nav',
    icon: Target
  },
  {
    id: 'ai-assistant',
    title: 'AI Command Center',
    description: 'Deploy Artificial Intelligence to architect complex mission parameters, generate tactical checklists, and optimize risk mitigation.',
    targetId: 'ai-assistant-card',
    icon: Zap
  },
  {
    id: 'notifications',
    title: 'Tactical Uplink',
    description: 'Monitor real-time mission updates and squad communications through the encrypted Tactical Signal hub.',
    targetId: 'notification-bell',
    icon: ShieldCheck
  },
  {
    id: 'profile',
    title: 'Mission Identity',
    description: 'Maintain your tactical profile. OPERATIVE: Your Mission Avatar is not configured. Please update your Profile Image URL to complete initialization.',
    targetId: 'profile-menu-button',
    icon: User,
    actionLabel: 'Initialize Profile',
    actionHref: '/dashboard/settings'
  }
]

export function OnboardingTour() {
  const { profile, completeTour } = useDashboard()
  const [currentStep, setCurrentStep] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (profile && profile.has_completed_tour === false) {
      const timeout = setTimeout(() => setIsVisible(true), 1500)
      return () => clearTimeout(timeout)
    }
  }, [profile])

  useEffect(() => {
    const step = TOUR_STEPS[currentStep]
    if (step?.targetId) {
      const el = document.getElementById(step.targetId)
      if (el) {
        setTargetRect(el.getBoundingClientRect())
      }
    } else {
      setTargetRect(null)
    }
  }, [currentStep, isVisible])

  const handleNext = () => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1)
    } else {
      handleComplete()
    }
  }

  const handleComplete = async () => {
    setIsVisible(false)
    await completeTour()
  }

  const handleAction = () => {
    const step = TOUR_STEPS[currentStep]
    if (step.actionHref) {
      router.push(step.actionHref)
      handleComplete()
    }
  }

  if (!isVisible || !profile) return null

  const step = TOUR_STEPS[currentStep]

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px] pointer-events-auto"
        onClick={handleComplete}
      />

      {/* Spotlight */}
      <AnimatePresence>
        {targetRect && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: 1, 
              scale: 1,
              top: targetRect.top - 10,
              left: targetRect.left - 10,
              width: targetRect.width + 20,
              height: targetRect.height + 20
            }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute bg-white/5 border-2 border-primary shadow-[0_0_50px_rgba(99,102,241,0.3)] rounded-2xl z-[100]"
          />
        )}
      </AnimatePresence>

      {/* Tooltip */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <motion.div 
          layout
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ 
            opacity: 1, 
            scale: 1, 
            y: 0,
            transition: { type: 'spring', damping: 25, stiffness: 300 }
          }}
          className={cn(
            "pointer-events-auto w-[calc(100vw-40px)] max-w-[400px] bg-card/80 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] shadow-2xl p-8 relative overflow-hidden",
            targetRect && "absolute transition-all duration-500"
          )}
          style={targetRect ? {
            top: Math.min(Math.max(20, targetRect.top + targetRect.height / 2 - 200), Math.max(20, window.innerHeight - 450)),
            left: Math.max(20, Math.min(
              window.innerWidth - 420,
              targetRect.left > window.innerWidth / 2 
                ? targetRect.left - 420 
                : targetRect.left + targetRect.width + 20
            ))
          } : {}}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary border border-primary/30">
              <step.icon size={20} />
            </div>
            <button 
              onClick={handleComplete}
              className="p-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Content */}
          <div className="space-y-4">
            <h3 className="text-xl font-black tracking-tighter uppercase italic">
              {step.title}
            </h3>
            <p className="text-sm text-muted-foreground font-medium leading-relaxed leading-6 border-l-2 border-primary/20 pl-4 italic">
              {step.description}
            </p>
          </div>

          {/* Footer */}
          <div className="mt-8 flex items-center justify-between">
            <div className="flex gap-1">
              {TOUR_STEPS.map((_, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "h-1 rounded-full transition-all duration-500",
                    i === currentStep ? "w-6 bg-primary" : "w-1.5 bg-border"
                  )} 
                />
              ))}
            </div>
            
            <div className="flex gap-3">
              {step.actionLabel ? (
                <button
                  onClick={handleAction}
                  className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-primary/20"
                >
                  {step.actionLabel} <ArrowRight size={12} />
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="flex items-center gap-2 bg-foreground text-background px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all"
                >
                  {currentStep === TOUR_STEPS.length - 1 ? 'Initiate' : 'Next Protocol'} <ChevronRight size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Decorative Sparkle */}
          <Sparkles className="absolute -right-4 -bottom-4 w-24 h-24 text-primary/5 -rotate-12 pointer-events-none" />
        </motion.div>
      </div>
    </div>
  )
}
