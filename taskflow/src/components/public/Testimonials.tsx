'use client'

import { motion } from 'framer-motion'
import { Quote } from 'lucide-react'
import { AnimatedText } from '@/components/public/AnimatedText'

const testimonials = [
  {
    content: "TaskFlow completely changed how our engineering team plans sprints. The AI-generated roadmaps are 90% accurate right out of the box.",
    author: "Elena Soroka",
    role: "VP of Engineering @ Nexa",
    avatar: "ES"
  },
  {
    content: "I've tried every project tool out there. TaskFlow is the only one that feels like it's actually working *with* me, not just tracking me.",
    author: "Marcus Chen",
    role: "Design Lead @ Prism",
    avatar: "MC"
  },
  {
    content: "The security features gave our legal team peace of mind. Supabase RLS is a game changer for SaaS platforms like this.",
    author: "Julian Reed",
    role: "CTO @ SecureFlow",
    avatar: "JR"
  },
  {
    content: "Simple, fast, and beautiful. The perfect blend of AI innovation and rock-solid project management fundamentals.",
    author: "Sarah Jenkins",
    role: "Product Manager @ Vercel",
    avatar: "SJ"
  }
]

export function Testimonials() {
  return (
    <section className="py-24 sm:py-32">
      <div className="w-full max-w-screen-2xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-base font-semibold leading-7 text-primary">Testimonials</h2>
          <AnimatedText 
            el="p"
            text="Trusted by makers worldwide."
            className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          />
        </div>

        <div className="flex flex-row overflow-x-auto snap-x snap-mandatory md:grid md:grid-cols-2 gap-8 pb-8 no-scrollbar">
          {testimonials.map((t, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              className="min-w-[85%] sm:min-w-[70%] md:min-w-0 snap-center p-8 rounded-[2rem] bg-card border border-border/50 relative group hover:border-primary/30 transition-all shadow-sm shadow-primary/5"
            >
              <Quote className="absolute top-6 right-8 h-8 w-8 text-primary/10 group-hover:text-primary/20 transition-colors" />
              <AnimatedText 
                text={`"${t.content}"`}
                className="text-lg leading-relaxed text-foreground mb-8 italic"
                stagger={0.015}
              />
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-primary">
                  {t.avatar}
                </div>
                <div>
                  <p className="font-bold text-foreground leading-none mb-1">{t.author}</p>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
