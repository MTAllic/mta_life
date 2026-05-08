'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Profile, DietLog as DL } from '@/lib/types'
import { format } from 'date-fns'
import ProfileToggle from './ProfileToggle'
import { Trash2, Plus, X } from 'lucide-react'
import DietPlan from './DietPlan'
import WaterTracker from './WaterTracker'

const MEAL_SECTIONS = [
  { key: 'Breakfast',  emoji: '🌅', color: 'text-[#b8860b]', bg: 'border-[#b8860b]/30' },
  { key: 'Lunch',      emoji: '☀️',  color: 'text-[#5c7a3a]', bg: 'border-[#5c7a3a]/30' },
  { key: 'Dinner',     emoji: '🌙',  color: 'text-[#7a5c3e]',  bg: 'border-[#7a5c3e]/30' },
  { key: 'Snack',      emoji: '🍎',  color: 'text-[#5c3317]',    bg: 'border-[#8b5a2b]/30' },
  { key: 'Drink',      emoji: '💧',  color: 'text-[#4a6b8a]', bg: 'border-[#4a6b8a]/30' },
]

export default function DietLog() {
  const [profile, setProfile] = useState<Profile>('talha')
  const [logs, setLogs] = useState<DL[]>([])
  const [subTab, setSubTab] = useState<'plan' | 'log'>('plan')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [addingMeal, setAddingMeal] = useState<string | null>(null)
  const [newEntry, setNewEntry] = useState({ food_item: '', calories: '', notes: '' })

  useEffect(() => {
    fetchLogs()
  }, [profile, selectedDate])

  async function fetchLogs() {
    setLoading(true)
    const { data } = await supabase
      .from('diet_logs')
      .select('*')
      .eq('profile', profile)
      .eq('date', selectedDate)
      .order('created_at')
    setLogs(data || [])
    setLoading(false)
  }

  async function saveEntry(meal: string) {
    if (!newEntry.food_item) return
    setSaving(true)
    await supabase.from('diet_logs').insert({
      profile,
      date: selectedDate,
      meal,
      food_item: newEntry.food_item,
      calories: newEntry.calories ? parseInt(newEntry.calories) : null,
      notes: newEntry.notes || null,
    })
    setNewEntry({ food_item: '', calories: '', notes: '' })
    setAddingMeal(null)
    setSaving(false)
    fetchLogs()
  }

  async function deleteLog(id: string) {
    await supabase.from('diet_logs').delete().eq('id', id)
    fetchLogs()
  }

  const totalCals = logs.reduce((s, e) => s + (e.calories || 0), 0)

  return (
    <div className="space-y-4">
      <ProfileToggle profile={profile} setProfile={(p) => { setProfile(p); setSubTab('plan') }} />

      {/* Sub-tabs */}
      <div className="flex gap-2 rounded-2xl p-1.5">
        <button
          onClick={() => setSubTab('plan')}
          className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${subTab === 'plan' ? 'bg-[#8b5a2b] text-[#faf3e0] shadow-sm' : 'text-[#7a5c3e]'}`}
        >
          📋 Plan
        </button>
        <button
          onClick={() => setSubTab('log')}
          className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${subTab === 'log' ? 'bg-[#8b5a2b] text-[#faf3e0] shadow-sm' : 'text-[#7a5c3e]'}`}
        >
          ✍️ Log
        </button>
      </div>

      {subTab === 'plan' && <DietPlan profile={profile} />}

      {subTab === 'log' && <>
      {/* Date selector */}
      <div className="glow-card px-4 py-3 flex items-center justify-between">
        <label className="text-[#7a5c3e] font-bold text-sm mb-0">📅 Date</label>
        <input
          type="date"
          value={selectedDate}
          onChange={e => setSelectedDate(e.target.value)}
          className="border-0 bg-transparent text-[#7a5c3e] font-bold text-sm text-right p-0 w-auto"
          style={{ width: 'auto' }}
        />
      </div>

      {/* Water Tracker */}
      <WaterTracker profile={profile} date={selectedDate} />

      {/* Calorie total */}
      {totalCals > 0 && (
        <div className="text-center text-xs font-bold text-[#7a5c3e]">
          Total: <span className="text-[#7a5c3e] text-sm">{totalCals} kcal</span> logged today
        </div>
      )}

      {loading ? (
        <div className="text-center text-[#5c3317] py-8 animate-pulse">Loading...</div>
      ) : (
        <div className="space-y-3">
          {MEAL_SECTIONS.map(({ key, emoji, color, bg }) => {
            const entries = logs.filter(l => l.meal === key)
            return (
              <div key={key} className="space-y-2">
                {/* Section header */}
                <div className={`flex items-center justify-between px-3 py-2 rounded-xl border ${bg}`}>
                  <span className={`font-black text-sm ${color}`}>{emoji} {key}</span>
                  <button
                    onClick={() => { setAddingMeal(addingMeal === key ? null : key); setNewEntry({ food_item: '', calories: '', notes: '' }) }}
                    className={`text-xs font-bold px-2 py-1 rounded-lg ${color} bg-white/70 border border-current`}
                  >
                    + Add
                  </button>
                </div>

                {/* Entries */}
                {entries.length === 0 && addingMeal !== key && (
                  <div className="text-xs text-[#7a5c3e] text-center py-1">Nothing logged</div>
                )}
                {entries.map(entry => (
                  <div key={entry.id} className="glow-card p-3 flex justify-between items-start">
                    <div>
                      <div className="font-semibold text-[#3d2b1a] text-sm">{entry.food_item}</div>
                      <div className="flex gap-2 mt-0.5">
                        {entry.calories && <span className="text-xs text-[#5c3317] font-bold">{entry.calories} kcal</span>}
                        {entry.notes && <span className="text-xs text-[#8b6543] italic">{entry.notes}</span>}
                      </div>
                    </div>
                    <button onClick={() => deleteLog(entry.id)} className="text-[#5c3317] hover:text-[#5c3317] p-1 ml-2">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}

                {/* Add form */}
                {addingMeal === key && (
                  <div className="glow-card p-3 space-y-2">
                    <input
                      type="text"
                      placeholder={`What did you have for ${key.toLowerCase()}?`}
                      value={newEntry.food_item}
                      onChange={e => setNewEntry({ ...newEntry, food_item: e.target.value })}
                      className="text-sm"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder="Calories (optional)"
                        value={newEntry.calories}
                        onChange={e => setNewEntry({ ...newEntry, calories: e.target.value })}
                        className="text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Notes (optional)"
                        value={newEntry.notes}
                        onChange={e => setNewEntry({ ...newEntry, notes: e.target.value })}
                        className="text-sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => saveEntry(key)} disabled={saving} className="glow-btn text-xs px-3 py-1.5 flex items-center gap-1">
                        <Plus size={12} /> Save
                      </button>
                      <button onClick={() => setAddingMeal(null)} className="glow-btn-outline text-xs px-3 py-1.5 flex items-center gap-1">
                        <X size={12} /> Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
      </>}
    </div>
  )
}
