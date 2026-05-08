'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { WorkoutLog } from '@/lib/types'

export default function LastWorkoutCard() {
  const [lastTalha, setLastTalha] = useState<WorkoutLog | null>(null)
  const [lastMeemo, setLastMeemo] = useState<WorkoutLog | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLast()
  }, [])

  async function fetchLast() {
    const { data } = await supabase
      .from('workout_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20)

    if (data) {
      const talha = data.find((d) => d.profile === 'talha') || null
      const meemo = data.find((d) => d.profile === 'meemo') || null
      setLastTalha(talha)
      setLastMeemo(meemo)
    }

    setLoading(false)
  }

  if (loading) {
    return (
      <div className="glow-card p-4 animate-pulse text-center text-[#7a5c3e] text-sm">
        Loading last workout...
      </div>
    )
  }

  if (!lastTalha && !lastMeemo) return null

  return (
    <div className="glow-card p-4">
      <h3 className="font-black text-sm text-[#5c3317] mb-3">🏋️ Last Workout</h3>
      <div className="grid grid-cols-2 gap-3">
        {lastTalha ? (
          <div className="rounded-xl p-3" style={{ backgroundColor: '#f0e6c8', border: '1px solid rgba(180,140,80,0.3)' }}>
            <div className="text-xs font-bold text-[#8b5a2b] mb-1">💪 Talha</div>
            <div className="font-black text-[#4a2810] text-sm leading-tight truncate">{lastTalha.exercise}</div>
            <div className="text-[10px] text-[#7a5c3e] mt-0.5">{lastTalha.date}</div>
            <div className="flex gap-2 mt-1 flex-wrap">
              {lastTalha.sets && (
                <span className="text-[10px] font-bold text-[#faf3e0] bg-[#8b5a2b] px-1.5 py-0.5 rounded-full">
                  {lastTalha.sets}×{lastTalha.reps || '—'}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-xl p-3 text-center text-xs text-[#7a5c3e]" style={{ backgroundColor: '#f0e6c8' }}>
            No workouts yet
          </div>
        )}

        {lastMeemo ? (
          <div className="rounded-xl p-3" style={{ backgroundColor: '#f0e6c8', border: '1px solid rgba(180,140,80,0.3)' }}>
            <div className="text-xs font-bold text-[#8b5a2b] mb-1">🌸 Meemo</div>
            <div className="font-black text-[#5c3317] text-sm leading-tight truncate">{lastMeemo.exercise}</div>
            <div className="text-[10px] text-[#7a5c3e] mt-0.5">{lastMeemo.date}</div>
            <div className="flex gap-2 mt-1 flex-wrap">
              {lastMeemo.sets && (
                <span className="text-[10px] font-bold text-[#faf3e0] bg-[#8b5a2b] px-1.5 py-0.5 rounded-full">
                  {lastMeemo.sets}×{lastMeemo.reps || '—'}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-xl p-3 text-center text-xs text-[#7a5c3e]" style={{ backgroundColor: '#f0e6c8' }}>
            No workouts yet
          </div>
        )}
      </div>
    </div>
  )
}
