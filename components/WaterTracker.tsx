'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Profile } from '@/lib/types'

interface WaterTrackerProps {
  profile: Profile
  date: string
}

export default function WaterTracker({ profile, date }: WaterTrackerProps) {
  const [glasses, setGlasses] = useState(0)
  const [logId, setLogId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchWater()
  }, [profile, date]) // eslint-disable-line react-hooks/exhaustive-deps

  async function fetchWater() {
    const { data } = await supabase
      .from('water_logs')
      .select('*')
      .eq('profile', profile)
      .eq('date', date)
      .single()

    if (data) {
      setGlasses(data.glasses ?? 0)
      setLogId(data.id)
    } else {
      setGlasses(0)
      setLogId(null)
    }
  }

  async function updateGlasses(newCount: number) {
    if (saving) return
    const count = Math.max(0, Math.min(8, newCount))
    setSaving(true)
    setGlasses(count)

    if (logId) {
      await supabase
        .from('water_logs')
        .update({ glasses: count })
        .eq('id', logId)
    } else {
      const { data } = await supabase
        .from('water_logs')
        .insert({ profile, date, glasses: count })
        .select()
        .single()
      if (data) setLogId(data.id)
    }

    setSaving(false)
  }

  function handleGlassTap(index: number) {
    // index is 0-based; glass number is index + 1
    const tappedGlassNumber = index + 1
    if (tappedGlassNumber === glasses) {
      // Tapping the last filled glass → decrement
      updateGlasses(glasses - 1)
    } else {
      // Tap any glass → set count to that glass number
      updateGlasses(tappedGlassNumber)
    }
  }

  return (
    <div className="glow-card p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-black text-sm text-[#5c3317]">💧 Water Intake</h3>
        <span className="text-xs font-bold text-[#7a5c3e]">
          {glasses} / 8 glasses
        </span>
      </div>

      {/* Glass icons */}
      <div className="flex gap-2 justify-center flex-wrap">
        {Array.from({ length: 8 }).map((_, i) => {
          const filled = i < glasses
          return (
            <button
              key={i}
              onClick={() => handleGlassTap(i)}
              className="text-2xl transition-transform active:scale-90"
              style={{
                filter: filled ? 'none' : 'grayscale(100%) opacity(0.35)',
                WebkitFilter: filled ? 'none' : 'grayscale(100%) opacity(0.35)',
              }}
              aria-label={`Glass ${i + 1}`}
            >
              💧
            </button>
          )
        })}
      </div>

      {glasses >= 8 && (
        <div className="text-center text-xs font-bold text-[#5c7a3a] mt-2">
          🎉 Daily goal reached!
        </div>
      )}
    </div>
  )
}
