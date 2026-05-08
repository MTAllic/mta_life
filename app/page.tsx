'use client'

import { useState } from 'react'
import Dashboard from '@/components/Dashboard'
import WorkoutLog from '@/components/WorkoutLog'
import DietLog from '@/components/DietLog'
import PointsBoard from '@/components/PointsBoard'
import LearningBoard from '@/components/LearningBoard'
import Nav from '@/components/Nav'

export type Tab = 'dashboard' | 'workout' | 'diet' | 'points' | 'learn'

export default function Home() {
  const [tab, setTab] = useState<Tab>('dashboard')

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="pt-8 pb-4 text-center">
        <h1 className="text-3xl font-black bg-gradient-to-r from-amber-600 via-yellow-700 to-amber-500 bg-clip-text text-transparent">
          🌿 Glowboard
        </h1>
        <p className="text-sm mt-1" style={{color:'#a0856a'}}>Talha & Meemo — our wellness journey</p>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-4">
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'workout' && <WorkoutLog />}
        {tab === 'diet' && <DietLog />}
        {tab === 'points' && <PointsBoard />}
        {tab === 'learn' && <LearningBoard />}
      </div>

      {/* Bottom Nav */}
      <Nav tab={tab} setTab={setTab} />
    </div>
  )
}
