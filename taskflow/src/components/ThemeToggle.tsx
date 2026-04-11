'use client'

import * as React from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { motion, AnimatePresence } from 'framer-motion'

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  const [transitionIndex, setTransitionIndex] = React.useState(0)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const transitions = [
    // 1. Slide & Rotate
    {
      initial: { y: -20, opacity: 0, rotate: -90 },
      animate: { y: 0, opacity: 1, rotate: 0 },
      exit: { y: 20, opacity: 0, rotate: 90 },
      transition: { duration: 0.3 }
    },
    // 2. Zoom & Spin
    {
      initial: { scale: 0, opacity: 0, rotate: -180 },
      animate: { scale: 1, opacity: 1, rotate: 0 },
      exit: { scale: 0, opacity: 0, rotate: 180 },
      transition: { type: 'spring', stiffness: 200, damping: 15 }
    },
    // 3. 3D Flip
    {
      initial: { rotateX: 90, opacity: 0 },
      animate: { rotateX: 0, opacity: 1 },
      exit: { rotateX: -90, opacity: 0 },
      transition: { duration: 0.4 }
    },
    // 4. Elastic Drop
    {
      initial: { y: -50, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: { scale: 0.5, opacity: 0 },
      transition: { type: 'spring', stiffness: 300, damping: 10 }
    },
    // 5. Blur Dissolve
    {
      initial: { filter: 'blur(10px)', opacity: 0, scale: 0.8 },
      animate: { filter: 'blur(0px)', opacity: 1, scale: 1 },
      exit: { filter: 'blur(10px)', opacity: 0, scale: 1.2 },
      transition: { duration: 0.5 }
    }
  ] as const


  const handleToggle = () => {
    const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    setTransitionIndex((prev) => (prev + 1) % transitions.length)
  }

  if (!mounted) {
    return (
      <div className="h-9 w-9 rounded-md border border-border bg-background shadow-sm" />
    )
  }

  const currentVariant = transitions[transitionIndex]
  const isDark = resolvedTheme === 'dark'

  return (
    <button
      onClick={handleToggle}
      className="relative h-9 w-9 flex items-center justify-center rounded-md border border-border bg-background shadow-sm hover:bg-muted transition-colors overflow-hidden"
      aria-label="Toggle theme"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={(resolvedTheme || 'theme') + transitionIndex}
          initial={currentVariant.initial}
          animate={currentVariant.animate}
          exit={currentVariant.exit}
          transition={currentVariant.transition}
        >
          {isDark ? (
            <Moon className="h-[1.2rem] w-[1.2rem] text-primary" />
          ) : (
            <Sun className="h-[1.2rem] w-[1.2rem] text-amber-500" />
          )}
        </motion.div>
      </AnimatePresence>
      <span className="sr-only">Toggle theme</span>
    </button>
  )
}
