'use client'

import dynamic from 'next/dynamic'

const BackgroundFallback = () => (
  <div className="fixed inset-0 -z-10 bg-background overflow-hidden">
    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_50%_50%,#3b82f6_0%,transparent_50%)] animate-pulse" />
    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_80%_20%,#a855f7_0%,transparent_50%)]" />
  </div>
)

export const LazyBackground = dynamic(
  () => import('./LandingBackground').then((mod) => mod.LandingBackground),
  { 
    ssr: false,
    loading: () => <BackgroundFallback />
  }
)
