'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { ThemeToggle } from '@/components/ThemeToggle'
import { AuthActions } from '@/components/public/AuthActions'

interface NavLink {
  href: string
  label: string
}

interface NavContainerProps {
  navLinks: NavLink[]
}

export function NavContainer({ navLinks }: NavContainerProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <>
      <header className="sticky top-0 z-50 w-full glass">
        <div className="w-full max-w-[1600px] mx-auto flex h-16 md:h-20 items-center px-4 md:px-12">
          <div className="flex w-full justify-between items-center">
            <Link href="/" className="flex items-center gap-2 md:gap-3 group">
              <div className="relative h-8 w-8 md:h-9 md:w-9 transition-transform group-hover:scale-110">
                <img 
                  src="/logo.png" 
                  alt="TaskFlow Logo" 
                  className="h-full w-full object-contain filter drop-shadow-xl shadow-primary/30"
                />
              </div>
              <span className="text-xl md:text-2xl font-black tracking-tighter">
                TaskFlow
              </span>
            </Link>
            
            <nav className="hidden lg:flex items-center gap-10">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href} className="text-sm font-bold text-muted-foreground hover:text-foreground transition-all">
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2 md:gap-4">
              <ThemeToggle />
              <div className="h-6 w-[1px] bg-border mx-1 hidden sm:block" />
              <div className="hidden sm:block">
                <AuthActions />
              </div>
              
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden h-10 w-10 flex items-center justify-center rounded-xl bg-muted/50 text-foreground"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-border bg-background/95 backdrop-blur-xl overflow-hidden"
            >
              <div className="px-6 py-8 flex flex-col gap-6">
                {navLinks.map((link) => (
                  <Link 
                    key={link.href} 
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-lg font-bold text-muted-foreground hover:text-primary transition-all"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="h-[1px] bg-border my-2" />
                <AuthActions />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  )
}
