'use client'

import { ShieldCheck, Lock, RefreshCw, BadgeCheck } from 'lucide-react'
import { AnimatedText } from '@/components/public/AnimatedText'

const signals = [
  { icon: ShieldCheck, label: 'SOC 2 Type II compliant' },
  { icon: Lock, label: 'GDPR & CCPA ready' },
  { icon: RefreshCw, label: '30-Day Money Back' },
  { icon: BadgeCheck, label: 'ISO 27001 Certified' },
]

export function TrustSignals() {
  return (
    <section className="py-20 border-t border-border/50 bg-muted/10">
      <div className="w-full max-w-screen-2xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {signals.map((s, idx) => (
            <div key={idx} className="flex flex-col items-center text-center gap-3">
              <div className="h-12 w-12 rounded-full bg-background border border-border flex items-center justify-center text-primary shadow-sm hover:scale-110 transition-transform">
                <s.icon className="h-6 w-6" />
              </div>
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-muted-foreground leading-tight px-2">
                {s.label}
              </p>
            </div>
          ))}
        </div>
        
        <div className="mt-24 max-w-4xl mx-auto rounded-[3rem] bg-card border border-border p-12 text-center relative overflow-hidden group">
           <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
           <AnimatedText 
             el="h3"
             text="Zero-Risk Performance Guarantee"
             className="text-2xl font-bold mb-4 relative z-10"
           />
           <AnimatedText 
             text="Try TaskFlow Pro for 30 days. If your team's project velocity doesn't increase by at least 20%, we'll refund every penny. No awkward conversations. No questions asked."
             className="text-muted-foreground leading-relaxed relative z-10"
             stagger={0.01}
             delay={0.2}
           />
        </div>
      </div>
    </section>
  )
}
