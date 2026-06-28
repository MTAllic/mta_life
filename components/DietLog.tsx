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
  const [subTab, setSubTab] = useState<'plan' | 'log' | 'shopping'>('plan')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [addingMeal, setAddingMeal] = useState<string | null>(null)
  const [newEntry, setNewEntry] = useState({ food_item: '', calories: '', notes: '' })
  const [planItems, setPlanItems] = useState<any[]>([])
  const [shoppingChecks, setShoppingChecks] = useState<Record<string, boolean>>({})

  useEffect(() => {
    fetchLogs()
  }, [profile, selectedDate])

  useEffect(() => {
    if (subTab === 'shopping') {
      fetchPlanItems()
      const saved = localStorage.getItem('glowboard_grocery_checks')
      if (saved) setShoppingChecks(JSON.parse(saved))
    }
  }, [subTab])

  async function fetchPlanItems() {
    setLoading(true)
    const { data } = await supabase
      .from('diet_plan_items')
      .select('*')
    setPlanItems(data || [])
    setLoading(false)
  }

  function toggleShoppingCheck(key: string) {
    const updated = { ...shoppingChecks, [key]: !shoppingChecks[key] };
    setShoppingChecks(updated);
    localStorage.setItem('glowboard_grocery_checks', JSON.stringify(updated));
  }

  function resetShoppingChecks() {
    setShoppingChecks({});
    localStorage.removeItem('glowboard_grocery_checks');
  }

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
      <div className="flex gap-2 rounded-2xl p-1.5 bg-[#efe8d5]/40 border border-[#c4a068]/20">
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
        <button
          onClick={() => setSubTab('shopping')}
          className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${subTab === 'shopping' ? 'bg-[#8b5a2b] text-[#faf3e0] shadow-sm' : 'text-[#7a5c3e]'}`}
        >
          🛒 Shopping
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

      {subTab === 'shopping' && (
        <div className="space-y-4">
          <div className="glow-card p-4 bg-[#fdf8ee] border border-amber-850/20 space-y-2">
            <div className="flex justify-between items-center">
              <div>
                <span className="font-black text-sm text-[#8b5a2b] flex items-center gap-1">🛒 Combined Grocery Sync</span>
                <p className="text-xs text-[#8b6543] mt-0.5">Aggregated list compiled from Talha & Meemo's active plans.</p>
              </div>
              <button
                onClick={resetShoppingChecks}
                className="text-xs font-bold px-2.5 py-1.5 rounded-lg border border-[#8b5a2b] text-[#8b5a2b] bg-white hover:bg-amber-900/5 transition-all"
              >
                Reset Checks
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {loading ? (
              <div className="text-center text-[#5c3317] py-8 animate-pulse">Compiling list...</div>
            ) : (() => {
              const compiled: Record<string, { name: string; profiles: string[] }> = {};
              planItems.forEach(item => {
                if (!item.food_item) return;
                const ingredients = item.food_item.split(/,|\band\b|\+/i);
                ingredients.forEach((rawName: string) => {
                  const name = rawName.trim().replace(/^\d+(\.\d+)?\s*(g|kg|ml|l|pcs|pc|slices|slice|cups|cup|tbsp|tsp)?\s*/i, '');
                  if (!name || name.length < 2) return;
                  const key = name.toLowerCase();
                  if (compiled[key]) {
                    if (!compiled[key].profiles.includes(item.profile)) {
                      compiled[key].profiles.push(item.profile);
                    }
                  } else {
                    compiled[key] = {
                      name: name.charAt(0).toUpperCase() + name.slice(1),
                      profiles: [item.profile]
                    };
                  }
                });
              });

              const list = Object.entries(compiled);
              if (list.length === 0) {
                return (
                  <div className="glow-card p-5 text-center text-[#7a5c3e] text-xs">
                    No items found in any profile's plan. Add some meals to get started!
                  </div>
                );
              }

              return list.map(([key, item]) => {
                const checked = !!shoppingChecks[key];
                return (
                  <div
                    key={key}
                    onClick={() => toggleShoppingCheck(key)}
                    className="glow-card p-3 flex items-center justify-between cursor-pointer select-none hover:bg-amber-900/5 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                        checked ? 'bg-[#5c7a3a] border-[#5c7a3a]' : 'border-[#c4a068]'
                      }`}>
                        {checked && <span className="text-white text-[10px] font-black">✓</span>}
                      </div>
                      <span className={`text-sm font-semibold transition-all ${
                        checked ? 'line-through text-[#8b6543]/50' : 'text-[#3d2b1a]'
                      }`}>
                        {item.name}
                      </span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#f5ead0] border border-[#c4a068]/30 font-bold text-[#8b6543]">
                      {item.profiles.map(p => p === 'talha' ? 'Talha' : 'Meemo').join(' & ')}
                    </span>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}
    </div>
  )
}
