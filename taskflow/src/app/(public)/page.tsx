'use client'

import { motion } from 'framer-motion'
import dynamic from 'next/dynamic'
import { Star, Sparkles, ArrowRight, CheckCircle2, Layout, Zap, Users, Globe, Shield, ArrowUpRight, BarChart3, Users2 } from 'lucide-react'
import Link from 'next/link'
import { GlowEffect } from '@/components/public/GlowEffect'
import { TracingBeam } from '@/components/public/TracingBeam'
import { StartTrialButton } from '@/components/public/StartTrialButton'
import { AnimatedText } from '@/components/public/AnimatedText'

// Lazy load heavy components
const HeroConsole = dynamic(() => import('@/components/public/HeroConsole').then(mod => mod.HeroConsole), { ssr: false })
const LogoCloud = dynamic(() => import('@/components/public/LogoCloud').then(mod => mod.LogoCloud), { ssr: false })
const HowItWorks = dynamic(() => import('@/components/public/HowItWorks').then(mod => mod.HowItWorks), { ssr: false })
const Testimonials = dynamic(() => import('@/components/public/Testimonials').then(mod => mod.Testimonials), { ssr: false })
const Pricing = dynamic(() => import('@/components/public/Pricing').then(mod => mod.Pricing), { ssr: false })
const FAQ = dynamic(() => import('@/components/public/FAQ').then(mod => mod.FAQ), { ssr: false })
const TrustSignals = dynamic(() => import('@/components/public/TrustSignals').then(mod => mod.TrustSignals), { ssr: false })
const TiltCard = dynamic(() => import('@/components/public/TiltCard').then(mod => mod.TiltCard), { ssr: false })

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
}

export default function HomePage() {
  return (
    <div className="relative overflow-hidden bg-transparent">
      <GlowEffect />
      
      <TracingBeam className="px-6">
        {/* 1. HERO SECTION */}
        <section className="relative pt-24 pb-20 md:pt-32 md:pb-32 w-full max-w-screen-2xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            <div className="flex-[0.8] max-w-2xl text-center lg:text-left">
              <motion.div 
                {...fadeIn}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-6"
              >
                <Sparkles className="w-3 h-3" />
                <span>Next-Gen Project Management</span>
              </motion.div>
              
              <AnimatedText 
                el="h1"
                text="Turn messy goals into structured roadmaps."
                highlight={["structured", "roadmaps."]}
                className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1]"
              />
              
              <AnimatedText 
                text="TaskFlow uses Claude AI to transform your project vision into a concrete plan. Built for high-velocity teams that demand speed and security."
                className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed max-w-xl mx-auto lg:mx-0"
                delay={0.4}
                stagger={0.02}
              />
              
              <motion.div 
                {...fadeIn}
                className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start"
              >
                <StartTrialButton className="w-full sm:w-auto px-10 py-5 rounded-2xl font-black text-lg">
                  Start FREE trial <ArrowRight className="w-5 h-5" />
                </StartTrialButton>
                <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground italic px-4">
                  No credit card required.
                </div>
              </motion.div>

              <motion.div 
                {...fadeIn}
                className="mt-12 flex flex-col sm:flex-row items-center gap-6 justify-center lg:justify-start"
              >
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-8 w-8 rounded-full border-2 border-background bg-muted flex items-center justify-center font-bold text-[10px] text-primary">
                        U{i}
                      </div>
                    ))}
                  </div>
                  <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    5k+ Users
                  </div>
                </div>
                <div className="h-4 w-[1px] bg-border hidden sm:block" />
                <div className="flex items-center gap-1.5">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest">4.9/5 Rating</span>
                </div>
              </motion.div>
            </div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9, x: 20 }}
              whileInView={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              viewport={{ once: true }}
              className="flex-[1.2] w-full hidden lg:block"
            >
              <HeroConsole />
            </motion.div>
          </div>
        </section>

        {/* 2. SOCIAL PROOF (ABOVE THE FOLD) */}
        <div className="relative w-full">
          <LogoCloud />
        </div>

        <div className="relative w-full max-w-screen-2xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-3 gap-12 text-center border-b border-border/50">
           <div>
              <p className="text-4xl font-black text-primary mb-2">99.9%</p>
              <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Platform Uptime</p>
           </div>
           <div>
              <p className="text-4xl font-black text-primary mb-2">50k+</p>
              <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Active Projects</p>
           </div>
           <div>
              <p className="text-4xl font-black text-primary mb-2">2.5s</p>
              <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">AI Response Time</p>
           </div>
        </div>

        {/* 3. PROBLEM + SOLUTION */}
        <HowItWorks />

        {/* 4. FEATURES & BENEFITS (BENTO GRID) */}
        <section id="features" className="relative w-full max-w-screen-2xl mx-auto px-4 py-24">
          <div className="text-center mb-16">
            <h2 className="text-base font-semibold leading-7 text-primary">Features</h2>
            <AnimatedText 
              el="p"
              text="Everything you need to deliver."
              className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight md:text-5xl"
            />
          </div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.15,
                  delayChildren: 0.2
                }
              }
            }}
            className="grid grid-cols-1 md:grid-cols-3 gap-10 auto-rows-[250px] sm:auto-rows-[300px] md:auto-rows-[350px]"
          >
            {/* AI Orchestration (Large Highlight) */}
            <TiltCard 
              className="md:col-span-2 md:row-span-2" 
              maxTilt={5}
              variants={{
                hidden: { opacity: 0, scale: 0.9, y: 30 },
                visible: { 
                  opacity: 1, 
                  scale: 1, 
                  y: 0,
                  transition: { type: "spring", damping: 20, stiffness: 100 }
                }
              }}
              whileHover={{ scale: 1.01, transition: { duration: 0.3 } }}
              whileTap={{ scale: 0.98 }}
            >
              <div 
                className="h-full p-8 rounded-[2.5rem] text-white shadow-2xl flex flex-col justify-end group border border-white/10 relative overflow-hidden h-full w-full"
                style={{
                  backgroundImage: 'url(/ai_orchestration_bg.png)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                 {/* Layer 1: global dark veil */}
                 <div className="absolute inset-0 rounded-[2.5rem] bg-black/40 pointer-events-none" />
                 {/* Layer 2: strong bottom-to-top gradient where text lives */}
                 <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-t from-black/95 via-black/60 to-transparent pointer-events-none" />
                 {/* Layer 3: primary tint */}
                 <div className="absolute inset-0 rounded-[2.5rem] bg-primary/10 mix-blend-multiply pointer-events-none" />
                 
                 {/* Frosted glass text panel */}
                 <div className="relative z-10 p-6 rounded-[2rem] bg-black/50 backdrop-blur-md border border-white/10 shadow-2xl overflow-hidden">
                   <motion.div 
                     animate={{ y: [0, -5, 0] }}
                     transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                     className="p-3 rounded-xl bg-primary/20 border border-primary/30 w-fit mb-4"
                   >
                     <Sparkles className="w-8 h-8 text-primary shadow-glow" />
                   </motion.div>
                   <h3
                     className="text-2xl sm:text-3xl font-black mb-3 tracking-tight leading-tight"
                     style={{ textShadow: '0 2px 12px rgba(0,0,0,0.9), 0 1px 3px rgba(0,0,0,1)' }}
                   >
                     AI Project Orchestration
                   </h3>
                   <p className="text-white/90 text-lg leading-relaxed" style={{ textShadow: '0 1px 6px rgba(0,0,0,0.8)' }}>
                     Claude AI handles the heavy lifting of project breakdown, planning, and task sequencing.
                   </p>
                 </div>
                 <Zap className="absolute right-0 bottom-0 translate-x-1/4 translate-y-1/4 opacity-10 w-[500px] h-[500px] group-hover:scale-110 transition-transform duration-1000" />
              </div>
            </TiltCard>

            {/* Security Card */}
            <TiltCard
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { 
                  opacity: 1, 
                  y: 0,
                  transition: { type: "spring", damping: 25, stiffness: 120 }
                }
              }}
              whileHover={{ y: -5, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div 
                className="h-full group relative p-6 rounded-[2rem] text-white border border-white/10 flex flex-col justify-between overflow-hidden shadow-sm h-full w-full"
                style={{
                  backgroundImage: 'url(/security_card_bg.png)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {/* Layer 1: global dark veil */}
                <div className="absolute inset-0 rounded-[2rem] bg-black/45 pointer-events-none" />
                {/* Layer 2: strong bottom-up gradient */}
                <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-t from-black/95 via-black/55 to-transparent pointer-events-none" />
                <div className="absolute inset-0 rounded-[2rem] bg-emerald-900/15 mix-blend-multiply pointer-events-none" />
                
                {/* Icon pill */}
                <motion.div 
                  animate={{ scale: [1, 1.1, 1] }} 
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="relative z-10 self-start p-2.5 rounded-xl bg-black/40 backdrop-blur-sm border border-emerald-500/20"
                >
                  <Shield className="w-8 h-8 text-emerald-300" />
                </motion.div>
                {/* Frosted glass text panel */}
                <div className="relative z-10 p-4 rounded-xl bg-black/50 backdrop-blur-md border border-white/10">
                  <h3
                    className="text-lg font-bold mb-1.5 tracking-tight"
                    style={{ textShadow: '0 2px 10px rgba(0,0,0,1)' }}
                  >
                    Secure & Private
                  </h3>
                  <p className="text-sm text-white/85 font-medium leading-relaxed" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
                    Enterprise security at the atomic level with Supabase RLS.
                  </p>
                </div>
              </div>
            </TiltCard>

            {/* RBAC Card */}
            <TiltCard
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { 
                  opacity: 1, 
                  y: 0,
                  transition: { type: "spring", damping: 25, stiffness: 120 }
                }
              }}
              whileHover={{ y: -5, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div 
                className="h-full group relative p-6 rounded-[2rem] text-white border border-white/10 flex flex-col justify-between overflow-hidden shadow-sm h-full w-full"
                style={{
                  backgroundImage: 'url(/rbac_card_bg.png)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {/* Layer 1: global dark veil */}
                <div className="absolute inset-0 rounded-[2rem] bg-black/45 pointer-events-none" />
                {/* Layer 2: strong bottom-up gradient */}
                <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-t from-black/95 via-black/55 to-transparent pointer-events-none" />
                <div className="absolute inset-0 rounded-[2rem] bg-amber-900/15 mix-blend-multiply pointer-events-none" />
                
                {/* Icon pill */}
                <motion.div 
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="relative z-10 self-start p-2.5 rounded-xl bg-black/40 backdrop-blur-sm border border-amber-500/20"
                >
                  <Users2 className="w-8 h-8 text-amber-300" />
                </motion.div>
                {/* Frosted glass text panel */}
                <div className="relative z-10 p-4 rounded-xl bg-black/50 backdrop-blur-md border border-white/10">
                  <h3
                    className="text-lg font-bold mb-1.5 tracking-tight"
                    style={{ textShadow: '0 2px 10px rgba(0,0,0,1)' }}
                  >
                    Granular RBAC
                  </h3>
                  <p className="text-sm text-white/85 font-medium leading-relaxed" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
                    Total control over who can see, edit, and orchestrate.
                  </p>
                </div>
              </div>
            </TiltCard>

            {/* Large Card: Deep Analytics */}
            <TiltCard 
              className="md:col-span-3" 
              maxTilt={3}
              variants={{
                hidden: { opacity: 0, scale: 0.95, y: 40 },
                visible: { 
                  opacity: 1, 
                  scale: 1, 
                  y: 0,
                  transition: { type: "spring", damping: 20, stiffness: 100 }
                }
              }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              <div 
                className="h-full group relative p-10 rounded-[2.5rem] text-white border border-white/10 flex flex-col md:flex-row items-center gap-12 overflow-hidden h-full w-full"
                style={{
                  backgroundImage: 'url(/analytics_card_bg.png)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center top',
                }}
              >
                {/* Layer 1: global dark veil */}
                <div className="absolute inset-0 rounded-[2.5rem] bg-black/50 pointer-events-none" />
                {/* Layer 2: left-to-right gradient (text is on the left) */}
                <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-r from-black/90 via-black/60 to-black/30 pointer-events-none" />
                <div className="absolute inset-0 rounded-[2.5rem] bg-indigo-900/15 mix-blend-multiply pointer-events-none" />
                <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-primary/10 blur-[100px] group-hover:bg-primary/20 transition-all duration-700" />
                
                {/* Frosted glass text panel */}
                <div className="flex-1 text-center md:text-left relative z-10 p-6 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10">
                  <motion.div
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <BarChart3 className="w-10 h-10 text-indigo-300 mb-4 mx-auto md:mx-0" />
                  </motion.div>
                  <h3
                    className="text-2xl font-black mb-3 tracking-tight"
                    style={{ textShadow: '0 2px 12px rgba(0,0,0,0.9)' }}
                  >
                    Deep Analytics
                  </h3>
                  <p className="text-white/90 text-base font-medium leading-relaxed max-w-md" style={{ textShadow: '0 1px 6px rgba(0,0,0,0.7)' }}>
                    Real-time PostHog analytics integrated into every dashboard pulse.
                  </p>
                </div>
                
                <div className="flex-1 w-full h-56 bg-black/30 backdrop-blur border border-white/10 rounded-[2rem] p-8 flex items-end gap-3 hover:bg-black/40 transition-all duration-500 relative z-10 shadow-inner overflow-hidden">
                   {[40, 70, 45, 90, 65, 80, 55, 95].map((h, i) => (
                     <motion.div 
                       key={i} 
                       initial={{ height: 0 }}
                       whileInView={{ height: `${h}%` }}
                       transition={{ delay: 0.5 + i * 0.05, duration: 0.8 }}
                       className="flex-1 bg-gradient-to-t from-indigo-400/60 to-indigo-400/20 rounded-t-lg" 
                     />
                   ))}
                </div>
              </div>
            </TiltCard>
          </motion.div>
        </section>

        {/* 5. SOCIAL PROOF (DEEP) */}
        <Testimonials />

        {/* 6. PRICING + FAQ */}
        <Pricing />
        <FAQ />

        {/* 7. TRUST & RISK REDUCTION */}
        <TrustSignals />

        {/* 8. FINAL CTA */}
        <section id="pricing" className="relative w-full max-w-screen-2xl mx-auto px-4 py-32 text-center">
            <div className="max-w-4xl mx-auto p-8 sm:p-12 md:p-24 rounded-[3rem] bg-foreground text-background relative overflow-hidden">
              <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-80 h-80 bg-primary/20 blur-[100px]" />
              <AnimatedText 
                el="h2"
                text="Scale your team's output today."
                className="text-4xl md:text-6xl font-black mb-8 tracking-tighter text-background"
              />
              <AnimatedText 
                text="Ship faster, plan smarter, and reclaim your time with TaskFlow."
                className="text-background/70 text-lg md:text-2xl mb-12 max-w-xl mx-auto font-medium"
                delay={0.2}
              />
              <StartTrialButton className="h-auto py-4 sm:h-16 px-10 sm:px-12 rounded-2xl font-black text-lg sm:text-xl">
                Get Started Now <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:translate-x-1" />
              </StartTrialButton>
            </div>
        </section>

      </TracingBeam>
    </div>
  )
}
