'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { StartTrialButton } from '@/components/public/StartTrialButton'
import { AnimatedText } from '@/components/public/AnimatedText'

const tiers = [
  {
    name: 'Starter',
    id: 'tier-starter',
    price: { monthly: '$0', annually: '$0' },
    description: 'Perfect for individuals and small side projects.',
    features: ['Up to 3 projects', 'Basic AI tasks', '24h support response', 'Public roadmaps'],
    cta: 'Get Started',
    mostPopular: false,
  },
  {
    name: 'Pro',
    id: 'tier-pro',
    price: { monthly: '$29', annually: '$24' },
    description: 'For growing teams that need velocity and AI power.',
    features: [
      'Unlimited projects',
      'Advanced Claude AI',
      'Priority support',
      'Custom workflows',
      'Team analytics',
    ],
    cta: 'Start Free Trial',
    mostPopular: true,
  },
  {
    name: 'Enterprise',
    id: 'tier-enterprise',
    price: { monthly: '$99', annually: '$79' },
    description: 'Custom security and scale for big organizations.',
    features: [
      'Everything in Pro',
      'SSO & SAML Auth',
      'Dedicated manager',
      '99.9% Uptime SLA',
      'Custom RLS policies',
    ],
    cta: 'Contact Sales',
    mostPopular: false,
  },
]

export function Pricing() {
  const [isAnnual, setIsAnnual] = useState(false)

  return (
    <section id="pricing" className="py-24 sm:py-32 overflow-hidden">
      <div className="w-full max-w-screen-2xl mx-auto px-6">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-base font-semibold leading-7 text-primary">Pricing</h2>
          <AnimatedText 
            el="p"
            text="Choose the right plan for your team"
            className="mt-2 text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
          />
        </div>
        <AnimatedText 
          text="Transparent pricing that scales with you. No hidden fees. No credit card required to start."
          className="mx-auto mt-6 max-w-2xl text-center text-lg leading-8 text-muted-foreground"
          stagger={0.01}
          delay={0.2}
        />

        <div className="mt-16 flex justify-center">
          <div className="relative flex items-center rounded-full bg-muted/50 p-1.5 backdrop-blur-sm border border-border/50">
            <button
              onClick={() => setIsAnnual(false)}
              className={cn(
                'relative px-6 py-2 text-sm font-bold transition-colors duration-300 focus:outline-none z-10',
                !isAnnual ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Monthly
              {!isAnnual && (
                <motion.div
                  layoutId="pricing-pill"
                  className="absolute inset-0 bg-primary rounded-full -z-10 shadow-lg shadow-primary/20"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </button>
            <button
              onClick={() => setIsAnnual(true)}
              className={cn(
                'relative px-6 py-2 text-sm font-bold transition-colors duration-300 focus:outline-none z-10',
                isAnnual ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Annually
              <span className={cn(
                "ml-1.5 inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider",
                isAnnual ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
              )}>
                -20%
              </span>
              {isAnnual && (
                <motion.div
                  layoutId="pricing-pill"
                  className="absolute inset-0 bg-primary rounded-full -z-10 shadow-lg shadow-primary/20"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          </div>
        </div>

        <div className="isolate mx-auto mt-16 grid max-w-md grid-cols-1 gap-y-8 sm:mt-20 lg:mx-0 lg:max-w-none lg:grid-cols-3 lg:gap-x-8">
          {tiers.map((tier, idx) => (
            <motion.div
              key={tier.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -10 }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              viewport={{ once: true }}
              className={cn(
                'relative rounded-3xl p-8 ring-1 transition-all duration-300 overflow-hidden',
                tier.mostPopular
                  ? 'bg-card ring-primary shadow-2xl shadow-primary/10'
                  : 'bg-background ring-border hover:ring-primary/50'
              )}
            >
              {/* Background Enhancement */}
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/grid.png')]" />
              {tier.mostPopular && (
                <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/10 blur-[60px]" />
              )}

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-x-4">
                  <h3 className={cn('text-lg font-bold leading-8', tier.mostPopular ? 'text-primary' : 'text-foreground')}>
                    {tier.name}
                  </h3>
                  {tier.mostPopular && (
                    <p className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold leading-5 text-primary flex items-center gap-1">
                      <Zap className="h-3 w-3 fill-current" /> Most Popular
                    </p>
                  )}
                </div>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">{tier.description}</p>
                <p className="mt-6 flex items-baseline gap-x-1">
                  <span className="text-4xl font-black tracking-tight text-foreground">
                    {isAnnual ? tier.price.annually : tier.price.monthly}
                  </span>
                  <span className="text-sm font-semibold leading-6 text-muted-foreground">/month</span>
                </p>
                <StartTrialButton
                  variant={tier.mostPopular ? 'primary' : 'outline'}
                  className={cn(
                    'mt-6 block w-full rounded-xl px-3 py-4 text-center text-sm font-black leading-6 shadow-sm',
                    tier.mostPopular && 'shadow-lg shadow-primary/20'
                  )}
                >
                  {tier.cta}
                </StartTrialButton>
                <ul className="mt-8 space-y-3 text-sm leading-6 text-muted-foreground">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex gap-x-3">
                      <Check className="h-6 w-5 flex-none text-primary font-bold" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
