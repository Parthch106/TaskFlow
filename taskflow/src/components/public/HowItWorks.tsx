'use client'

import { motion } from 'framer-motion'
import { MessageSquare, Cpu, Rocket } from 'lucide-react'
import { TiltCard } from '@/components/public/TiltCard'
import { AnimatedText } from '@/components/public/AnimatedText'

const steps = [
  {
    title: 'Articulate Your Vision',
    description: 'Tell TaskFlow what you need to build in plain English. Describe your goals, hurdles, and desired outcomes.',
    icon: MessageSquare,
    color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
  {
    title: 'AI Orchestration',
    description: 'Claude AI analyzes your input and generates a complete project roadmap, breaking it down into atomic tasks.',
    icon: Cpu,
    color: 'bg-primary/10 text-primary border-primary/20',
  },
  {
    title: 'Deliver at Scale',
    description: 'Ship with confidence using our real-time collaboration tools, automated reminders, and progress tracking.',
    icon: Rocket,
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
]

export function HowItWorks() {
  return (
    <section className="py-24 sm:py-32">
      <div className="w-full max-w-screen-2xl mx-auto px-6">
        <div className="mx-auto max-w-2xl lg:text-center mb-16">
          <h2 className="text-base font-semibold leading-7 text-primary">Process</h2>
          <AnimatedText 
            el="p"
            text="From chaos to clarity in 3 steps."
            className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl italic"
          />
          <p className="mt-6 text-lg leading-8 text-muted-foreground">
            We've removed the manual overhead of project planning. Focus on what you build, not how you organize it.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          {/* Connector Line (Desktop) */}
          <div className="hidden md:block absolute top-[60px] left-[15%] right-[15%] h-[2px] bg-gradient-to-r from-transparent via-border to-transparent -z-10" />
          
          {steps.map((step, idx) => (
            <TiltCard key={idx} maxTilt={8}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.15, duration: 0.5, ease: "easeOut" }}
                viewport={{ once: true }}
                className="h-full group relative flex flex-col items-center text-center p-8 rounded-3xl bg-card border border-border/50 shadow-sm hover:shadow-2xl hover:shadow-primary/10 transition-all overflow-hidden"
              >
                {/* Abstract Background Vignette */}
                <div className={`absolute -top-24 -right-24 w-48 h-48 blur-[80px] opacity-0 group-hover:opacity-20 transition-opacity duration-700 ${step.color.split(' ')[0]}`} />
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')]" />

                <div className={`h-16 w-16 rounded-2xl border flex items-center justify-center mb-6 shadow-inner relative z-10 ${step.color}`}>
                  <step.icon className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold mb-3 relative z-10">{step.title}</h3>
                <AnimatedText 
                  text={step.description}
                  className="text-muted-foreground leading-relaxed relative z-10"
                  stagger={0.01}
                />
              </motion.div>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  )
}
