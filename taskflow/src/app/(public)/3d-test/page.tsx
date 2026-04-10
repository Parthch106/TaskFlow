'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ModelViewer } from '@/components/public/3d/ModelViewer'
import { WindyDayModel, CyberSphere } from '@/components/public/3d/Models'
import { Cuboid as Cube, Globe, Box, Info } from 'lucide-react'

export default function ThreeDTestPage() {
  const [activeModel, setActiveModel] = useState<'windy' | 'sphere'>('windy')

  return (
    <div className="container mx-auto px-6 py-24 min-h-screen">
      <div className="max-w-screen-2xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">
              3D Engine <span className="text-primary italic">Lab</span>
            </h1>
            <p className="text-muted-foreground text-lg font-medium">
              A high-performance testing environment for our custom 3D assets. This laboratory helps us optimize lighting, scale, and interactivity before production.
            </p>
          </div>
          
          <div className="flex gap-2 p-1 bg-muted rounded-2xl">
            <button
              onClick={() => setActiveModel('windy')}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                activeModel === 'windy' ? 'bg-primary text-primary-foreground shadow-lg' : 'hover:bg-muted/80 text-muted-foreground'
              }`}
            >
              <Cube className="w-4 h-4" />
              <span>A Windy Day</span>
            </button>
            <button
              onClick={() => setActiveModel('sphere')}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                activeModel === 'sphere' ? 'bg-primary text-primary-foreground shadow-lg' : 'hover:bg-muted/80 text-muted-foreground'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>Cyber Sphere</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Viewer */}
          <div className="lg:col-span-2">
            <ModelViewer>
              {activeModel === 'windy' ? <WindyDayModel /> : <CyberSphere />}
            </ModelViewer>
          </div>

          {/* Model Information */}
          <div className="flex flex-col gap-6">
            <div className="p-8 rounded-[2.5rem] bg-card border border-border shadow-sm flex-1">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-primary" /> Asset Specs
              </h2>
              
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Technical Format</p>
                  <p className="font-bold">{activeModel === 'windy' ? 'GLB v2.0 (Meshoptimizer Compressed)' : 'High-Res Texture Mapping (Sphere)'}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Original Size</p>
                    <p className="font-bold">{activeModel === 'windy' ? '57.6 MB' : '3.8 MB'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Optimized Size</p>
                    <p className="font-bold text-primary">{activeModel === 'windy' ? '7.5 MB (-87%)' : '3.8 MB'}</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-border">
                  <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                    {activeModel === 'windy' 
                      ? 'This environment model uses complex geometry to simulate a high-fidelity outdoor scene. Ideal for background immersion.' 
                      : 'The Cyber Sphere uses your custom 1030.jpg mapped with a PBR (Physically Based Rendering) standard for procedural light absorption.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-[2.5rem] bg-primary text-primary-foreground flex flex-col justify-between overflow-hidden relative group">
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-2">Production Ready?</h3>
                <p className="text-primary-foreground/80 text-sm font-medium mb-6 leading-relaxed">
                  These assets are now optimized for web delivery. They can be integrated into the landing page hero for a "WOW" first impression.
                </p>
                <button className="px-6 py-3 bg-white text-primary rounded-xl font-bold text-sm shadow-xl hover:scale-105 transition-transform active:scale-95">
                  Deploy to Landing Page
                </button>
              </div>
              <Box className="absolute right-0 bottom-0 translate-x-1/4 translate-y-1/4 w-32 h-32 opacity-20 group-hover:rotate-12 transition-transform duration-700" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
