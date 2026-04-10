'use client'

import { motion } from 'framer-motion'

const logos = [
  { name: 'Vercel', logo: 'VERCEL' },
  { name: 'Stripe', logo: 'STRIPE' },
  { name: 'Supabase', logo: 'SUPABASE' },
  { name: 'GitHub', logo: 'GITHUB' },
  { name: 'Linear', logo: 'LINEAR' },
  { name: 'Anthropic', logo: 'ANTHROPIC' },
]

export function LogoCloud() {
  return (
    <div className="py-24 sm:py-32 border-y border-border/50 bg-background/50">
      <div className="w-full max-w-screen-2xl mx-auto px-6">
        <p className="text-center text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground mb-12">
          Powering the next generation of builders
        </p>
        <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
          {logos.map((logo) => (
            <motion.div
              key={logo.name}
              whileHover={{ scale: 1.05, opacity: 1 }}
              className="flex items-center gap-2 group cursor-default"
            >
              <span className="text-2xl font-black tracking-tighter text-foreground group-hover:text-primary transition-colors">
                {logo.logo}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
