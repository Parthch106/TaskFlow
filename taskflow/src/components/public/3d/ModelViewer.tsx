'use client'

import React, { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stage, PerspectiveCamera, Environment, Float, Html, useProgress } from '@react-three/drei'
import { motion } from 'framer-motion'

function Loader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div className="flex flex-col items-center gap-4">
        <div className="w-48 h-1 bg-muted rounded-full overflow-hidden">
          <motion.div 
             className="h-full bg-primary" 
             initial={{ width: 0 }}
             animate={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-primary">
          Loading 3D Engine {Math.round(progress)}%
        </p>
      </div>
    </Html>
  )
}

export function ModelViewer({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full h-[600px] rounded-[3rem] overflow-hidden bg-muted/20 border border-border relative group">
      <Canvas shadows dpr={[1, 2]}>
        <Suspense fallback={<Loader />}>
          <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
          <Stage environment="city" intensity={0.6} shadows={{ type: 'contact', opacity: 0.5, blur: 2 } as any}>
            <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
              {children}
            </Float>
          </Stage>
          <OrbitControls makeDefault autoRotate autoRotateSpeed={0.5} enableZoom={false} />
        </Suspense>
      </Canvas>
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-background/80 backdrop-blur rounded-full border border-border text-[10px] font-bold uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 transition-opacity">
        Drag to Orbit | Scroll to Zoom
      </div>
    </div>
  )
}
