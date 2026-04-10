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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[250px] sm:auto-rows-[300px] md:auto-rows-[350px]">
            {/* AI Orchestration (Large Highlight) */}
            <TiltCard className="md:col-span-2 md:row-span-2" maxTilt={5}>
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="h-full p-8 rounded-[2.5rem] bg-primary text-primary-foreground shadow-2xl flex flex-col justify-end group border border-white/10 relative overflow-hidden"
              >
                 <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] pointer-events-none" />
                 <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 blur-[100px] group-hover:bg-white/20 transition-all duration-700" />
                 
                 <div className="absolute top-8 left-8 p-3 rounded-2xl bg-white/10 backdrop-blur-md relative z-10">
                    <Sparkles className="w-8 h-8" />
                 </div>
                  <div className="relative z-10 pt-4">
                     <h3 className="text-2xl sm:text-3xl font-black mb-4 tracking-tight leading-tight">AI Project Orchestration</h3>
                    <p className="text-primary-foreground/80 text-lg max-sm">
                      Claude AI handles the heavy lifting of project breakdown, planning, and task sequencing.
                    </p>
                 </div>
                 <Zap className="absolute right-0 bottom-0 translate-x-1/4 translate-y-1/4 opacity-10 w-[500px] h-[500px]" />
              </motion.div>
            </TiltCard>

            {/* Security Card */}
            <TiltCard>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="h-full group relative p-8 rounded-[2rem] bg-card border border-border flex flex-col justify-between overflow-hidden shadow-sm"
              >
                <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
                
                <Shield className="w-10 h-10 text-primary relative z-10" />
                <div className="relative z-10 mt-auto">
                  <h3 className="text-xl font-bold mb-2 tracking-tight">Secure & Private</h3>
                  <p className="text-sm text-muted-foreground font-medium">
                    Enterprise security at the atomic level with Supabase RLS.
                  </p>
                </div>
              </motion.div>
            </TiltCard>

            {/* RBAC Card */}
            <TiltCard>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="h-full group relative p-8 rounded-[2rem] bg-card border border-border flex flex-col justify-between overflow-hidden shadow-sm"
              >
                <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />
                
                <Users2 className="w-10 h-10 text-primary relative z-10" />
                <div className="relative z-10 mt-auto">
                  <h3 className="text-xl font-bold mb-2 tracking-tight">Granular RBAC</h3>
                  <p className="text-sm text-muted-foreground font-medium">
                    Total control over who can see, edit, and orchestrate.
                  </p>
                </div>
              </motion.div>
            </TiltCard>

            {/* Large Card: Deep Analytics */}
            <TiltCard className="md:col-span-3" maxTilt={3}>
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="h-full group relative p-10 rounded-[2.5rem] bg-muted/30 border border-border flex flex-col md:flex-row items-center gap-12 overflow-hidden"
              >
                <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/grid.png')]" />
                <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-primary/5 blur-[100px] group-hover:bg-primary/10 transition-all duration-700" />
                
                <div className="flex-1 text-center md:text-left relative z-10">
                  <BarChart3 className="w-12 h-12 text-primary mb-6 mx-auto md:mx-0" />
                  <h3 className="text-3xl font-black mb-4 tracking-tight">Deep Analytics</h3>
                  <p className="text-muted-foreground text-lg font-medium leading-relaxed max-w-md">
                    Real-time PostHog analytics integrated into every dashboard pulse.
                  </p>
                </div>
                
                <div className="flex-1 w-full h-56 bg-background/50 backdrop-blur border border-white/5 rounded-[2rem] p-8 flex items-end gap-3 hover:bg-background transition-all duration-500 relative z-10 shadow-inner overflow-hidden">
                   {[40, 70, 45, 90, 65, 80, 55, 95].map((h, i) => (
                     <motion.div 
                       key={i} 
                       initial={{ height: 0 }}
                       whileInView={{ height: `${h}%` }}
                       transition={{ delay: 0.5 + i * 0.05, duration: 0.8 }}
                       className="flex-1 bg-gradient-to-t from-primary/40 to-primary/10 rounded-t-lg" 
                     />
                   ))}
                </div>
              </motion.div>
            </TiltCard>
          </div>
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
