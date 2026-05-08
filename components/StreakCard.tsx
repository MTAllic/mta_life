'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { format, subDays } from 'date-fns'

export default function StreakCard() {
  const [streak, setStreak] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    computeStreak()
  }, [])

  async function computeStreak() {
    const { data } = await supabase
      .from('workout_logs')
      .select('date, profile')
      .order('date', { ascending: false })

    if (!data || data.length === 0) {
      setStreak(0)
      setLoading(false)
      return
    }

    // Build a set of unique dates where at least one profile worked out
    const dateSets = new Set<string>(data.map((d) => d.date))

    // Count consecutive days going back from today
    let count = 0
    let checkDate = new Date()

    while (true) {
      const dateStr = format(checkDate, 'yyyy-MM-dd')
      if (dateSets.has(dateStr)) {
        count++
        checkDate = subDays(checkDate, 1)
      } else {
        // Allow missing today (workout not logged yet today)
        if (count === 0) {
          // Check yesterday before giving up
          checkDate = subDays(checkDate, 1)
          const yesterdayStr = format(checkDate, 'yyyy-MM-dd')
          if (dateSets.has(yesterdayStr)) {
            count++
            checkDate = subDays(checkDate, 1)
            continue
          }
        }
        break
      }
    }

    setStreak(count)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="glow-card p-4 text-center animate-pulse text-[#7a5c3e] text-sm">
        Loading streak...
      </div>
    )
  }

  return (
    <div className="glow-card p-4 flex items-center gap-4">
      <div className="text-4xl">🔥</div>
      <div>
        <div className="text-3xl font-black text-[#5c3317]">{streak}</div>
        <div className="text-xs font-bold text-[#7a5c3e] uppercase tracking-wide">day streak</div>
      </div>
      {streak >= 3 && (
        <div className="ml-auto text-xs font-bold text-[#5c7a3a]">
          {streak >= 7 ? '🏆 Amazing!' : streak >= 5 ? '⚡ Hot!' : '💪 Keep going!'}
        </div>
      )}
    </div>
  )
}
