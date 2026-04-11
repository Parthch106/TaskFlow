'use client'

import dynamic from 'next/dynamic'
import DashboardLoading from '../loading'

const AIAssistant = dynamic(() => import('@/components/dashboard/AIAssistant').then(mod => mod.AIAssistant), {
  loading: () => <DashboardLoading />
})

export default function AIAssistantPage() {
  return <AIAssistant />
}
