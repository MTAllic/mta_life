'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

interface NextReward {
  title: string
  points_required: number
}

interface Props {
  profile: 'talha' | 'meemo'
}

export default function RewardCard({ profile }: Props) {
  const [totalPoints, setTotalPoints] = useState(0)
  const [nextReward, setNextReward] = useState<NextReward | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [profile])

  async function fetchData() {
    setLoading(true)
    const [txnRes, rewardsRes] = await Promise.all([
      supabase.from('points_transactions').select('points, type').eq('profile', profile),
      supabase.from('rewards').select('title, points_required').eq('is_active', true).order('points_required', { ascending: true }),
    ])

    const txns = txnRes.data || []
    const earned = txns.filter(t => t.type === 'earn').reduce((s, r) => s + r.points, 0)
    const spent = txns.filter(t => t.type === 'redeem').reduce((s, r) => s + r.points, 0)
    const balance = earned - spent
    setTotalPoints(balance)

    const rewards = rewardsRes.data || []
    setNextReward(rewards.find(r => r.points_required > balance) || null)
    setLoading(false)
  }

  const isMemeo = profile === 'meemo'
  const emoji = isMemeo ? '🌸' : '💪'
  const name = isMemeo ? 'Meemo' : 'Talha'

  if (loading) return (
    <div className="glow-card p-4 animate-pulse">
      <div className="h-4 bg-[#c4a882] rounded w-1/2 mb-2" />
      <div className="h-8 bg-[#c4a882] rounded w-1/3" />
    </div>
  )

  return (
    <div className="glow-card p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="font-black text-sm text-[#4a2810]">{emoji} {name}</span>
        <span className="text-2xl font-black text-[#5c3317]">{totalPoints} <span className="text-xs font-semibold text-[#7a5c3e]">pts</span></span>
      </div>

      {nextReward ? (
        <>
          <div className="flex justify-between text-xs text-[#7a5c3e] mb-1">
            <span className="truncate pr-2">Next: {nextReward.title}</span>
            <span className="whitespace-nowrap">{totalPoints} / {nextReward.points_required}</span>
          </div>
          <div className="w-full bg-[#c4a882] rounded-full h-2.5">
            <div
              className="h-2.5 rounded-full bg-[#5c3317] transition-all"
              style={{ width: `${Math.min((totalPoints / nextReward.points_required) * 100, 100)}%` }}
            />
          </div>
        </>
      ) : (
        <div className="text-xs font-bold text-[#5c7a3a] text-center mt-1">🎉 All rewards unlocked!</div>
      )}
    </div>
  )
}
