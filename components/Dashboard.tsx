'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { format, subDays } from 'date-fns'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import QuoteCard from './QuoteCard'
import StreakCard from './StreakCard'
import LastWorkoutCard from './LastWorkoutCard'
import WeeklyCalorieBar from './WeeklyCalorieBar'
import { MEEMO_BADGES } from '@/lib/badges'

const DASH_BADGE_STYLE = `
  @keyframes dashFloat {
    0%, 100% { transform: translateY(0px) scale(1); }
    50%       { transform: translateY(4px) scale(1.08); }
  }
  @keyframes dashGlow {
    0%, 100% { opacity: 0.3; }
    50%       { opacity: 0.7; }
  }
`

interface WeeklyData {
  date: string
  talha: number
  meemo: number
}

export default function Dashboard() {
  const [weeklyWorkouts, setWeeklyWorkouts] = useState<WeeklyData[]>([])
  const [todayPoints, setTodayPoints] = useState(0)
  const [totalPoints, setTotalPoints] = useState(0)
  const [talha_total, settalhaTotal] = useState(0)
  const [meemo_total, setMeemoTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [nextReward, setNextReward] = useState<{ title: string; points_required: number } | null>(null)
  const [meemoPoints, setMeemoPoints] = useState(0)
  const [talhaWorkouts, setTalhaWorkouts] = useState(0)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    const today = format(new Date(), 'yyyy-MM-dd')
    const sevenDaysAgo = format(subDays(new Date(), 6), 'yyyy-MM-dd')

    const [workoutsRes, pointsRes, totalPointsRes, rewardsRes, allWorkoutsRes, meemoTxnRes] = await Promise.all([
      supabase.from('workout_logs').select('profile, date').gte('date', sevenDaysAgo).lte('date', today),
      supabase.from('habit_logs').select('points_earned').eq('date', today).eq('profile', 'meemo'),
      supabase.from('points_transactions').select('points, type').eq('profile', 'meemo'),
      supabase.from('rewards').select('title, points_required').eq('is_active', true).order('points_required', { ascending: true }),
      supabase.from('workout_logs').select('id', { count: 'exact' }).eq('profile', 'talha'),
      supabase.from('points_transactions').select('points, type').eq('profile', 'meemo'),
    ])

    // Weekly workout chart data
    const days: WeeklyData[] = []
    for (let i = 6; i >= 0; i--) {
      const d = format(subDays(new Date(), i), 'yyyy-MM-dd')
      const label = format(subDays(new Date(), i), 'EEE')
      const logs = workoutsRes.data || []
      days.push({
        date: label,
        talha: logs.filter((l) => l.profile === 'talha' && l.date === d).length,
        meemo: logs.filter((l) => l.profile === 'meemo' && l.date === d).length,
      })
    }
    setWeeklyWorkouts(days)

    // Today's points
    const tp = (pointsRes.data || []).reduce((s, r) => s + r.points_earned, 0)
    setTodayPoints(tp)

    // Total points balance
    const txns = totalPointsRes.data || []
    const earned = txns.filter((t) => t.type === 'earn').reduce((s, r) => s + r.points, 0)
    const spent = txns.filter((t) => t.type === 'redeem').reduce((s, r) => s + r.points, 0)
    setTotalPoints(earned - spent)

    // Next reward
    const balance = earned - spent
    const rewards = rewardsRes.data || []
    const next = rewards.find(r => r.points_required > balance) || null
    setNextReward(next)

    // Badges data
    const meemoTxns = meemoTxnRes.data || []
    const meemoEarned = meemoTxns.filter(t => t.type === 'earn').reduce((s, r) => s + r.points, 0)
    const meemoSpent = meemoTxns.filter(t => t.type === 'redeem').reduce((s, r) => s + r.points, 0)
    setMeemoPoints(meemoEarned - meemoSpent)
    setTalhaWorkouts(allWorkoutsRes.count || 0)

    // Workout counts
    const allWorkouts = workoutsRes.data || []
    settalhaTotal(allWorkouts.filter((w) => w.profile === 'talha').length)
    setMeemoTotal(allWorkouts.filter((w) => w.profile === 'meemo').length)

    setLoading(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-[#5c3317] text-lg animate-pulse">Loading Glowboard... 🌸</div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <style>{DASH_BADGE_STYLE}</style>
      {/* Today's Wisdom */}
      <QuoteCard />

      {/* Streak */}
      <StreakCard />

      {/* Profile cards */}
      <div className="flex flex-col gap-3">
        {/* Meemo — workout count + badge + reward progress */}
        <div className="glow-card p-4 text-center" style={{ overflow: 'visible' }}>
          <div className="text-3xl mb-1">🌸</div>
          <div className="font-black text-[#5c3317] text-lg">Meemo</div>
          <div className="text-3xl font-black text-[#5c3317]">{meemo_total}</div>
          <div className="text-xs text-[#5c3317]">workouts this week</div>
          {(() => {
            const MINI = 'https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images/ranked-mini-crests/'
            const earnedBadges = MEEMO_BADGES.filter(b => meemoPoints >= b.threshold)
            if (earnedBadges.length === 0) return null
            const getTierKey = (t: number) => t <= 50 ? 'iron' : t <= 200 ? 'bronze' : t <= 350 ? 'silver' : t <= 600 ? 'gold' : t <= 700 ? 'emerald' : t <= 1000 ? 'platinum' : t <= 2000 ? 'diamond' : t <= 2500 ? 'master' : t <= 3500 ? 'grandmaster' : 'challenger'
            const getTierGlow = (t: number) => t <= 50 ? '#6878a0' : t <= 200 ? '#c87832' : t <= 350 ? '#8898c8' : t <= 600 ? '#d4a800' : t <= 700 ? '#00b870' : t <= 1000 ? '#00c8a0' : t <= 2000 ? '#3090ff' : t <= 2500 ? '#9040e0' : t <= 3500 ? '#e03030' : '#00d8ff'
            const getTierColor = (t: number) => t <= 50 ? '#8898c8' : t <= 200 ? '#e8a045' : t <= 350 ? '#c0d0f0' : t <= 600 ? '#ffe040' : t <= 700 ? '#40e898' : t <= 1000 ? '#40e8c8' : t <= 2000 ? '#80c0ff' : t <= 2500 ? '#c070ff' : t <= 3500 ? '#ff7070' : '#80f0ff'
            const highest = earnedBadges[earnedBadges.length - 1]
            return (
              <div className="mt-3">
                <div className="flex gap-3 overflow-x-auto justify-center pb-1 pt-3" style={{ scrollbarWidth: 'none' }}>
                  {earnedBadges.map(badge => {
                    const isCurrent = badge.key === highest.key
                    const tierKey = getTierKey(badge.threshold)
                    const glow = getTierGlow(badge.threshold)
                    const color = getTierColor(badge.threshold)
                    return (
                      <div key={badge.key} className="flex-shrink-0 flex flex-col items-center gap-0.5">
                        {/* Mini crest on top */}
                        <div style={{ position: 'relative', width: 28, height: 28, overflow: 'visible' }}>
                          {isCurrent && (
                            <div style={{
                              position: 'absolute', inset: -3, borderRadius: '50%',
                              background: `radial-gradient(circle, ${glow}88, transparent 70%)`,
                              animation: 'dashGlow 4s ease-in-out infinite',
                            }} />
                          )}
                          <img
                            src={`${MINI}${tierKey}.svg`}
                            alt={tierKey}
                            width={28} height={28}
                            style={{
                              objectFit: 'contain',
                              position: 'relative', zIndex: 1,
                              filter: `drop-shadow(0 0 ${isCurrent ? 4 : 1}px ${glow})`,
                              animation: isCurrent ? 'dashFloat 3.5s ease-in-out infinite' : undefined,
                            }}
                          />
                        </div>
                        {/* Emoji below crest */}
                        <div style={{ fontSize: 13, lineHeight: 1 }}>{badge.emoji}</div>
                        {/* Badge name */}
                        <div style={{ fontSize: 9, fontWeight: 800, color: isCurrent ? color : '#9a8070', textAlign: 'center', maxWidth: 40 }}>
                          {badge.name}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })()}
          {nextReward && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-[#7a5c3e] mb-1">
                <span className="truncate pr-1 text-left">Next: {nextReward.title}</span>
                <span className="whitespace-nowrap">{meemoPoints}/{nextReward.points_required}</span>
              </div>
              <div className="w-full bg-[#c4a882] rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-[#5c3317] transition-all"
                  style={{ width: `${Math.min((meemoPoints / nextReward.points_required) * 100, 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Talha — workout count only */}
        <div className="glow-card p-4 text-center">
          <div className="text-3xl mb-1">💪</div>
          <div className="font-black text-[#4a2810] text-lg">Talha</div>
          <div className="text-3xl font-black text-[#4a2810]">{talha_total}</div>
          <div className="text-xs text-[#4a2810]">workouts this week</div>
        </div>
      </div>

      {/* Last Workout */}
      <LastWorkoutCard />

      {/* Weekly workout chart */}
      <div className="glow-card p-5">
        <h2 className="text-base font-black text-[#5c3317] mb-4">📊 Weekly Workouts</h2>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={weeklyWorkouts}>
            <CartesianGrid strokeDasharray="3 3" stroke="#d4b896" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#8b6543' }} />
            <YAxis tick={{ fontSize: 11, fill: '#8b6543' }} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                background: '#f5ead0',
                border: '1px solid #c19a57',
                borderRadius: '12px',
                color: '#5c3d1e',
              }}
            />
            <Line type="monotone" dataKey="talha" stroke="#8b5a2b" strokeWidth={2.5} dot={{ fill: '#8b5a2b', r: 4 }} name="Talha" />
            <Line type="monotone" dataKey="meemo" stroke="#c19a57" strokeWidth={2.5} dot={{ fill: '#c19a57', r: 4 }} name="Meemo" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Weekly Calorie Bar */}
      <WeeklyCalorieBar />
    </div>
  )
}
