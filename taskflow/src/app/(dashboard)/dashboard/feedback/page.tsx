'use client'

import dynamic from 'next/dynamic'
import DashboardLoading from '../loading'

const FeedbackView = dynamic(() => import('@/components/dashboard/FeedbackView').then(mod => mod.FeedbackView), {
  loading: () => <DashboardLoading />
})

export default function FeedbackPage() {
  return <FeedbackView />
}
