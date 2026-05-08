'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { format, subDays } from 'date-fns'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, Legend,
} from 'recharts'

interface DayData {
  date: string
  talha: number
  meemo: number
}

export default function WeeklyCalorieBar() {
  const [data, setData] = useState<DayData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    const today = format(new Date(), 'yyyy-MM-dd')
    const sevenDaysAgo = format(subDays(new Date(), 6), 'yyyy-MM-dd')

    const { data: logs } = await supabase
      .from('diet_logs')
      .select('profile, date, calories')
      .gte('date', sevenDaysAgo)
      .lte('date', today)

    const days: DayData[] = []
    for (let i = 6; i >= 0; i--) {
      const d = format(subDays(new Date(), i), 'yyyy-MM-dd')
      const label = format(subDays(new Date(), i), 'EEE')
      const dayLogs = logs || []
      days.push({
        date: label,
        talha: dayLogs
          .filter((l) => l.profile === 'talha' && l.date === d)
          .reduce((s, l) => s + (l.calories || 0), 0),
        meemo: dayLogs
          .filter((l) => l.profile === 'meemo' && l.date === d)
          .reduce((s, l) => s + (l.calories || 0), 0),
      })
    }

    setData(days)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="glow-card p-5 animate-pulse text-center text-[#7a5c3e] text-sm">
        Loading calorie data...
      </div>
    )
  }

  return (
    <div className="glow-card p-5">
      <h2 className="text-base font-black text-[#5c3317] mb-4">🍽️ Weekly Calories</h2>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} barCategoryGap="25%">
          <CartesianGrid strokeDasharray="3 3" stroke="#d4b896" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8b6543' }} />
          <YAxis tick={{ fontSize: 11, fill: '#8b6543' }} />
          <Tooltip
            contentStyle={{
              background: '#f5ead0',
              border: '1px solid #c19a57',
              borderRadius: '12px',
              color: '#5c3d1e',
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: '11px', color: '#8b6543' }}
          />
          {/* Target lines */}
          <ReferenceLine y={2500} stroke="#8b5a2b" strokeDasharray="4 3" label={{ value: 'T 2500', fill: '#8b5a2b', fontSize: 9 }} />
          <ReferenceLine y={1800} stroke="#c19a57" strokeDasharray="4 3" label={{ value: 'M 1800', fill: '#c19a57', fontSize: 9 }} />
          <Bar dataKey="talha" name="Talha" fill="#8b5a2b" radius={[4, 4, 0, 0]} />
          <Bar dataKey="meemo" name="Meemo" fill="#c19a57" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
