'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { HABITS, HabitLog, Reward } from '@/lib/types'
import { format } from 'date-fns'
import { Trophy, Gift, CheckCircle } from 'lucide-react'
import confetti from 'canvas-confetti'
import BadgeDisplay from './BadgeDisplay'

export default function PointsBoard() {
  const profile = 'meemo'
  const [todayLogs, setTodayLogs] = useState<HabitLog[]>([])
  const [totalPoints, setTotalPoints] = useState(0)
  const [rewards, setRewards] = useState<Reward[]>([])
  const [saving, setSaving] = useState<string | null>(null)
  const [claiming, setClaiming] = useState<string | null>(null)
  const [tab, setTab] = useState<'habits' | 'rewards' | 'history' | 'badges'>('habits')
  const [showAdjust, setShowAdjust] = useState(false)
  const [adjustUnlocked, setAdjustUnlocked] = useState(false)
  const [adjustPassword, setAdjustPassword] = useState('')
  const [adjustPasswordError, setAdjustPasswordError] = useState(false)
  const [adjustPoints, setAdjustPoints] = useState('')
  const [adjustReason, setAdjustReason] = useState('')
  const [adjustType, setAdjustType] = useState<'add' | 'remove'>('add')
  const [removing, setRemoving] = useState(false)
  // keep old names for compat
  const showRemove = showAdjust
  const setShowRemove = setShowAdjust
  const removePoints = adjustPoints
  const setRemovePoints = setAdjustPoints
  const removeReason = adjustReason
  const setRemoveReason = setAdjustReason
  const [history, setHistory] = useState<HabitLog[]>([])
  const [glowClaimed, setGlowClaimed] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('glowClaimed') || '[]') } catch { return [] }
  })
  const [resetInput, setResetInput] = useState('')

  const today = format(new Date(), 'yyyy-MM-dd')

  useEffect(() => { fetchAll() }, [])

  async function fetchAll() {
    const [habitRes, txnRes, rewardsRes, historyRes] = await Promise.all([
      supabase.from('habit_logs').select('*').eq('date', today).eq('profile', profile),
      supabase.from('points_transactions').select('*').eq('profile', profile),
      supabase.from('rewards').select('*').eq('is_active', true).order('points_required'),
      supabase.from('habit_logs').select('*').eq('profile', profile).order('created_at', { ascending: false }).limit(50),
    ])

    setTodayLogs(habitRes.data || [])

    const txns = txnRes.data || []
    const earned = txns.filter((t) => t.type === 'earn').reduce((s: number, r: { points: number }) => s + r.points, 0)
    const spent = txns.filter((t) => t.type === 'redeem').reduce((s: number, r: { points: number }) => s + r.points, 0)
    setTotalPoints(earned - spent)

    setRewards(rewardsRes.data || [])
    setHistory(historyRes.data || [])
  }

  async function logHabit(habitKey: string, habitLabel: string, points: number) {
    setSaving(habitKey)
    const { data: inserted } = await supabase.from('habit_logs').insert({
      date: today,
      profile,
      habit_key: habitKey,
      habit_label: habitLabel,
      points_earned: points,
    }).select().single()

    if (inserted) {
      await supabase.from('points_transactions').insert({
        date: today,
        profile,
        type: 'earn',
        points,
        description: `${habitLabel} — habit logged`,
      })
    }

    setSaving(null)
    fetchAll()
  }

  async function undoHabit(habitKey: string, habitLabel: string, points: number) {
    // Delete the most recent log for this habit today
    const log = [...todayLogs].reverse().find(l => l.habit_key === habitKey)
    if (!log) return
    await supabase.from('habit_logs').delete().eq('id', log.id)
    // Remove the matching earn transaction
    const { data: txns } = await supabase
      .from('points_transactions')
      .select('id')
      .eq('profile', profile)
      .eq('date', today)
      .eq('type', 'earn')
      .eq('points', points)
      .eq('description', `${habitLabel} — habit logged`)
      .order('created_at', { ascending: false })
      .limit(1)
    if (txns && txns.length > 0) {
      await supabase.from('points_transactions').delete().eq('id', txns[0].id)
    }
    fetchAll()
  }

  async function claimReward(reward: Reward) {
    if (totalPoints < reward.points_required) return
    setClaiming(reward.id)

    await supabase.from('points_transactions').insert({
      date: today,
      profile,
      type: 'redeem',
      points: reward.points_required,
      description: `Claimed: ${reward.title}`,
    })

    await supabase.from('reward_claims').insert({
      reward_id: reward.id,
      reward_title: reward.title,
      points_spent: reward.points_required,
      claimed_at: new Date().toISOString(),
    })

    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#c19a57', '#8b5a2b', '#f5ead0', '#5c7a3a'],
    })

    const updated = [...glowClaimed, reward.id]
    setGlowClaimed(updated)
    localStorage.setItem('glowClaimed', JSON.stringify(updated))

    setClaiming(null)
    fetchAll()
  }

  async function removePointsManual() {
    const pts = parseInt(adjustPoints)
    if (!pts || pts <= 0) return
    setRemoving(true)
    await supabase.from('points_transactions').insert({
      date: today,
      profile,
      type: adjustType === 'add' ? 'earn' : 'redeem',
      points: pts,
      description: adjustReason || (adjustType === 'add' ? 'Manual adjustment' : 'Manual deduction'),
    })
    setAdjustPoints('')
    setAdjustReason('')
    setShowAdjust(false)
    setRemoving(false)
    fetchAll()
  }

  function getTodayCount(habitKey: string) {
    return todayLogs.filter((l) => l.habit_key === habitKey).length
  }

  const todayPoints = todayLogs.reduce((s, l) => s + l.points_earned, 0)

  return (
    <div className="space-y-4">
      {/* Points header */}
      <div className="glow-card p-5 text-center">
        <div className="text-5xl font-black text-[#5c3317]">
          {totalPoints}
        </div>
        <div className="text-[#7a5c3e] font-semibold mt-1">🌸 Meemo&apos;s Points Balance</div>
        <div className="text-sm text-[#5c3317] mt-0.5">+{todayPoints} earned today</div>
        <button
          onClick={() => { setShowAdjust(!showAdjust); setAdjustUnlocked(false); setAdjustPassword(''); setAdjustPasswordError(false) }}
          className="mt-3 text-xs font-bold text-[#8b6543] border border-[#c4a068] bg-[#f0e6c8] px-3 py-1.5 rounded-full hover:bg-[#e0d0b0] transition-all"
        >
          ⚖️ Adjust Points
        </button>
        {showAdjust && !adjustUnlocked && (
          <div className="mt-3 space-y-2 text-left">
            <label className="text-xs text-[#7a5c3e]">Enter password to adjust points</label>
            <input
              type="password"
              placeholder="password"
              value={adjustPassword}
              onChange={e => { setAdjustPassword(e.target.value); setAdjustPasswordError(false) }}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  if (adjustPassword === 'masillymeemo') { setAdjustUnlocked(true) }
                  else { setAdjustPasswordError(true) }
                }
              }}
            />
            {adjustPasswordError && <p className="text-xs text-red-400 font-bold">Wrong password 🙅</p>}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (adjustPassword === 'masillymeemo') { setAdjustUnlocked(true) }
                  else { setAdjustPasswordError(true) }
                }}
                className="flex-1 glow-btn text-sm py-2"
              >
                Unlock
              </button>
              <button onClick={() => setShowAdjust(false)} className="glow-btn-outline text-sm px-4 py-2">Cancel</button>
            </div>
          </div>
        )}
        {showAdjust && adjustUnlocked && (
          <div className="mt-3 space-y-2 text-left">
            {/* Add / Remove toggle */}
            <div className="flex rounded-xl overflow-hidden border border-[#c4a068]">
              <button
                onClick={() => setAdjustType('add')}
                className={`flex-1 py-1.5 text-xs font-bold transition-all ${adjustType === 'add' ? 'bg-[#5c7a3a] text-white' : 'bg-[#f0e6c8] text-[#5c7a3a]'}`}
              >
                + Add Points
              </button>
              <button
                onClick={() => setAdjustType('remove')}
                className={`flex-1 py-1.5 text-xs font-bold transition-all ${adjustType === 'remove' ? 'bg-red-400 text-white' : 'bg-[#f0e6c8] text-red-400'}`}
              >
                − Remove Points
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label>Points</label>
                <input type="number" placeholder="e.g. 50" value={adjustPoints} onChange={e => setAdjustPoints(e.target.value)} />
              </div>
              <div>
                <label>Reason (optional)</label>
                <input type="text" placeholder="e.g. bonus" value={adjustReason} onChange={e => setAdjustReason(e.target.value)} />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={removePointsManual}
                disabled={removing}
                className={`flex-1 text-white font-bold text-sm py-2 rounded-2xl transition-all ${adjustType === 'add' ? 'bg-[#5c7a3a] hover:bg-[#4a6830]' : 'bg-red-400 hover:bg-red-500'}`}
              >
                {removing ? 'Saving...' : adjustType === 'add' ? 'Confirm Add' : 'Confirm Remove'}
              </button>
              <button onClick={() => setShowAdjust(false)} className="glow-btn-outline text-sm px-4 py-2">Cancel</button>
            </div>
          </div>
        )}
        <div className="mt-3">
          <div className="flex justify-between text-xs text-[#7a5c3e] mb-1">
            <span>Progress to $200 Shopping Reward</span>
            <span>{Math.min(totalPoints, 700)} / 700</span>
          </div>
          <div className="w-full bg-[#c4a882] rounded-full h-3">
            <div
              className="h-3 rounded-full bg-[#5c3317] transition-all"
              style={{ width: `${Math.min((totalPoints / 700) * 100, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['habits', 'rewards', 'history', 'badges'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded-2xl text-sm font-bold capitalize transition-all ${
              tab === t
                ? 'bg-[#8b5a2b] text-[#faf3e0] shadow-sm'
                : 'bg-[#efe8d5] text-[#4a2810] border border-[#c4a068]'
            }`}
          >
            {t === 'habits' ? '✨ Habits' : t === 'rewards' ? '🎁 Rewards' : t === 'history' ? '📋 History' : '🏅 Badges'}
          </button>
        ))}
      </div>

      {/* Habits tab */}
      {tab === 'habits' && (
        <div className="space-y-3">
          <p className="text-xs text-[#7a5c3e] text-center">Tap to log a habit and earn points 🌟</p>
          {HABITS.map((habit) => {
            const count = getTodayCount(habit.key)
            const maxed = count >= (habit.max_per_day || 1)
            return (
              <div key={habit.key} className="glow-card p-4 flex justify-between items-center">
                <div>
                  <div className={`font-bold text-sm ${maxed ? 'text-[#8b6543]' : 'text-[#7a5c3e]'}`}>
                    {habit.label}
                  </div>
                  <div className="text-xs text-[#5c3317] mt-0.5">
                    +{habit.points} pts · logged {count}x today
                    {habit.max_per_day > 1 && ` (max ${habit.max_per_day}x)`}
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                  {/* Undo last log */}
                  {count > 0 && (
                    <button
                      onClick={() => undoHabit(habit.key, habit.label, habit.points)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#8b6543] bg-[#f0e6c8] border border-[#c4a068] hover:bg-[#e0d0b0] transition-all text-sm font-bold"
                      title="Undo last log"
                    >
                      ↩
                    </button>
                  )}
                  {/* Log button */}
                  <button
                    onClick={() => !maxed && logHabit(habit.key, habit.label, habit.points)}
                    disabled={maxed || saving === habit.key}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      maxed
                        ? 'bg-[#e8f0dc] text-[#5c7a3a] cursor-default'
                        : 'bg-[#8b5a2b] text-[#faf3e0] shadow-sm hover:shadow-lg active:scale-95'
                    }`}
                  >
                    {maxed ? <CheckCircle size={20} /> : saving === habit.key ? '...' : '+'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Rewards tab */}
      {tab === 'rewards' && (
        <div className="space-y-3">
          {rewards.length === 0 ? (
            <div className="glow-card p-8 text-center text-[#7a5c3e]">
              No rewards set up yet — add some from Supabase! 🎁
            </div>
          ) : (
            rewards.map((reward) => {
              const canClaim = totalPoints >= reward.points_required
              const isGlowing = glowClaimed.includes(reward.id)
              return (
                <div
                  key={reward.id}
                  className="glow-card p-4"
                  style={isGlowing ? {
                    boxShadow: '0 0 0 2px #c19a57, 0 0 18px 4px #f5d97a, 2px 2px 0px rgba(80,50,20,0.2)',
                    background: '#fffbea',
                  } : undefined}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-bold text-[#7a5c3e] flex items-center gap-2">
                        <Trophy size={16} className="text-[#b8860b]" />
                        {reward.title}
                      </div>
                      {reward.description && (
                        <div className="text-xs text-[#7a5c3e] mt-0.5">{reward.description}</div>
                      )}
                      <div className="text-sm text-[#5c3317] font-bold mt-1">{reward.points_required} pts</div>
                    </div>
                    {isGlowing ? (
                      <span className="ml-3 flex-shrink-0 px-3 py-2 rounded-2xl text-sm font-bold flex items-center gap-1 text-[#5c3317]"
                        style={{ background: 'linear-gradient(135deg, #f5d97a, #c19a57)', boxShadow: '0 0 10px #f5d97a' }}>
                        ✓ Claimed!
                      </span>
                    ) : (
                      <button
                        onClick={() => canClaim && claimReward(reward)}
                        disabled={!canClaim || claiming === reward.id}
                        className={`ml-3 flex-shrink-0 px-3 py-2 rounded-2xl text-sm font-bold transition-all flex items-center gap-1 ${
                          canClaim
                            ? 'bg-[#8b5a2b] text-[#faf3e0] shadow-md hover:shadow-lg'
                            : 'bg-gray-100 text-[#8b6543] cursor-not-allowed'
                        }`}
                      >
                        <Gift size={14} />
                        {claiming === reward.id ? '...' : 'Claim'}
                      </button>
                    )}
                  </div>
                  {!canClaim && !isGlowing && (
                    <div className="mt-2">
                      <div className="w-full bg-[#c4a882] rounded-full h-1.5">
                        <div
                          className="h-1.5 rounded-full bg-[#5c3317]"
                          style={{ width: `${Math.min((totalPoints / reward.points_required) * 100, 100)}%` }}
                        />
                      </div>
                      <div className="text-xs text-[#7a5c3e] mt-0.5">
                        {reward.points_required - totalPoints} more points needed
                      </div>
                    </div>
                  )}
                </div>
              )
            })
          )}

          {glowClaimed.length > 0 && (
            <div className="glow-card p-3 mt-2">
              <p className="text-xs text-[#7a5c3e] mb-1.5">Type <strong>claimed</strong> to reset glow</p>
              <input
                type="text"
                placeholder="claimed"
                value={resetInput}
                onChange={e => {
                  setResetInput(e.target.value)
                  if (e.target.value.toLowerCase() === 'claimed') {
                    setGlowClaimed([])
                    localStorage.removeItem('glowClaimed')
                    setResetInput('')
                  }
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Badges tab */}
      {tab === 'badges' && (
        <BadgeDisplay totalPoints={totalPoints} />
      )}

      {/* History tab */}
      {tab === 'history' && (
        <div className="space-y-2">
          {history.length === 0 ? (
            <div className="glow-card p-8 text-center text-[#7a5c3e]">No habit history yet 📋</div>
          ) : (
            history.map((log) => (
              <div key={log.id} className="glow-card p-3 flex justify-between items-center">
                <div>
                  <div className="text-sm font-semibold text-[#7a5c3e]">{log.habit_label}</div>
                  <div className="text-xs text-[#8b6543]">{log.date}</div>
                </div>
                <span className="text-xs font-bold text-[#5c3317] font-bold">
                  +{log.points_earned} pts
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
