'use client'

import React from 'react'
import { motion, useInView, Variants } from 'framer-motion'
import { useRef } from 'react'

interface AnimatedTextProps {
  text: string
  className?: string
  el?: React.ElementType
  once?: boolean
  stagger?: number
  delay?: number
  variant?: 'word' | 'letter' | 'blur'
  highlight?: string | string[]
}

const defaultVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
    filter: 'blur(8px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.8,
      ease: [0.2, 0.65, 0.3, 0.9],
    },
  },
}

export function AnimatedText({
  text,
  className,
  el: Wrapper = 'p',
  once = true,
  stagger = 0.05,
  delay = 0,
  variant = 'word',
  highlight,
}: AnimatedTextProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once, amount: 0.1 })

  // Split text into words or characters
  const parts = variant === 'letter' ? text.split('') : text.split(' ')

  const Component = Wrapper as any

  return (
    <Component className={className} ref={ref}>
      <span className="sr-only">{text}</span>
      {isInView && (
        <motion.span
          initial="hidden"
          animate="visible"
          transition={{ staggerChildren: stagger, delayChildren: delay }}
          aria-hidden="true"
          className="inline-block"
        >
        {parts.map((part, index) => {
          const isHighlighted = Array.isArray(highlight) 
            ? highlight.some((h: string) => part.toLowerCase().includes(h.toLowerCase()))
            : highlight && part.toLowerCase().includes(highlight.toLowerCase())

          return (
            <motion.span
              key={index}
              variants={defaultVariants}
              className={isHighlighted ? "text-primary bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent italic inline-block animated-word" : "inline-block animated-word"}
              style={{ 
                marginRight: variant === 'word' ? '0.25em' : '0',
                willChange: "transform, opacity"
              }}
            >
              {part}
            </motion.span>
          )
        })}
      </motion.span>
      )}
    </Component>
  )
}
