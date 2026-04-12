'use client'

import React, { useRef, useState } from 'react'
import { HTMLMotionProps, motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

interface TiltCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode
  maxTilt?: number
  glowColor?: string
}

export function TiltCard({ 
  children, 
  className = "", 
  maxTilt = 10,
  glowColor = "rgba(129, 140, 248, 0.15)",
  ...motionProps 
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  
  // Motion values for the tilt
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  // Smoothing out the movement
  const springConfig = { damping: 20, stiffness: 150, mass: 0.5 }
  const xSpring = useSpring(x, springConfig)
  const ySpring = useSpring(y, springConfig)

  // Map motion values to rotation degrees
  const rotateX = useTransform(ySpring, [-0.5, 0.5], [maxTilt, -maxTilt])
  const rotateY = useTransform(xSpring, [-0.5, 0.5], [-maxTilt, maxTilt])

  // Glow position tracking
  const [glowPos, setGlowPos] = useState({ x: 0, y: 0 })
  const [isHovering, setIsHovering] = useState(false)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    
    const rect = cardRef.current.getBoundingClientRect()
    
    // Calculate normalized position (-0.5 to 0.5)
    const mouseX = (e.clientX - rect.left) / rect.width
    const mouseY = (e.clientY - rect.top) / rect.height
    
    x.set(mouseX - 0.5)
    y.set(mouseY - 0.5)
    
    // Update glow position (px)
    setGlowPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    })
  }

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    x.set(0)
    y.set(0)
    setIsHovering(false)
    // Call the original onMouseLeave if provided
    if (motionProps.onMouseLeave) motionProps.onMouseLeave(e as any)
  }

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsHovering(true)
    // Call the original onMouseEnter if provided
    if (motionProps.onMouseEnter) motionProps.onMouseEnter(e as any)
  }

  return (
    <motion.div
      {...motionProps}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        ...motionProps.style,
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        perspective: "1000px",
        backfaceVisibility: "hidden",
        willChange: "transform",
      }}
      className={`relative antialiased no-theme-transition ${className}`}
    >
      {/* Dynamic Cursor Glow */}
      <motion.div
        animate={{ opacity: isHovering ? 1 : 0 }}
        className="pointer-events-none absolute -inset-px rounded-inherit z-10 transition-opacity duration-300"
        style={{
          background: `radial-gradient(400px circle at ${glowPos.x}px ${glowPos.y}px, ${glowColor}, transparent 80%)`,
        }}
      />
      
      {/* Content wrapper to maintain 3D child layering */}
      <div style={{ transform: "translateZ(30px)" }} className="h-full w-full">
        {children}
      </div>
    </motion.div>
  )
}
