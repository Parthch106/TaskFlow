'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

const faqs = [
  {
    question: "How does the AI task generation work?",
    answer: "We use Anthropic's Claude 3.5 Sonnet to process your project descriptions. It understands intent, context, and typical software development workflows to generate accurate, prioritized tasks and milestones."
  },
  {
    question: "Is my data secure on TaskFlow?",
    answer: "Absolutely. Every project and task is protected by Supabase Row-Level Security (RLS). This means data is isolated at the database level—one user can never see or access another's data without explicit permission."
  },
  {
    question: "Can I use TaskFlow for non-technical projects?",
    answer: "Yes! TaskFlow's AI is versatile. Whether you're planning a marketing campaign, a wedding, or a cross-country move, the AI adapts its breakdown logic to the domain of your request."
  },
  {
    question: "Is there a limit on the Free plan?",
    answer: "The Starter plan allows for up to 3 active projects and 50 AI-generated tasks per month. It's perfect for testing the waters and managing small side projects."
  },
  {
    question: "What happens if I need to cancel my subscription?",
    answer: "You can cancel any time from your settings page. You will retain access to your Pro features until the end of your billing cycle, after which you'll be moved back to the Starter plan."
  }
]

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section className="py-24 sm:py-32 bg-muted/20">
      <div className="w-full max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-base font-semibold leading-7 text-primary">Questions</h2>
          <p className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl italic">
            Commonly Asked.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div 
              key={idx} 
              className="border border-border rounded-2xl bg-card overflow-hidden transition-all duration-300 hover:border-primary/30"
            >
              <button
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
              >
                <span className="font-bold text-lg">{faq.question}</span>
                <motion.div
                  animate={{ rotate: openIndex === idx ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                </motion.div>
              </button>
              
              <AnimatePresence>
                {openIndex === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                  >
                    <div className="px-6 pb-6 pt-0 text-muted-foreground leading-relaxed">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
