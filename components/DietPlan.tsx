'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Profile } from '@/lib/types'
import { Pencil, Check, X, Plus, Trash2 } from 'lucide-react'

interface DietPlanItem {
  id: string
  profile: Profile
  meal: string
  food_item: string
  calories: string | null
  notes: string | null
  sort_order: number
}

const MEAL_SECTIONS = [
  { key: 'Breakfast', emoji: '🌅', color: 'text-[#b8860b]', bg: 'border-[#b8860b]/30' },
  { key: 'Lunch',     emoji: '☀️',  color: 'text-[#5c7a3a]', bg: 'border-[#5c7a3a]/30' },
  { key: 'Dinner',    emoji: '🌙',  color: 'text-[#7a5c3e]', bg: 'border-[#7a5c3e]/30' },
  { key: 'Snack',     emoji: '🍎',  color: 'text-[#5c3317]',   bg: 'border-[#8b5a2b]/30' },
  { key: 'Drink',     emoji: '💧',  color: 'text-[#4a6b8a]', bg: 'border-[#4a6b8a]/30' },
]

export default function DietPlan({ profile }: { profile: Profile }) {
  const [items, setItems] = useState<DietPlanItem[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ food_item: '', calories: '', notes: '' })
  const [addingMeal, setAddingMeal] = useState<string | null>(null)
  const [newItem, setNewItem] = useState({ food_item: '', calories: '', notes: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchPlan()
  }, [profile])

  async function fetchPlan() {
    const { data } = await supabase
      .from('diet_plan_items')
      .select('*')
      .eq('profile', profile)
      .order('meal')
      .order('sort_order')
    setItems(data || [])
  }

  function startEdit(item: DietPlanItem) {
    setEditingId(item.id)
    setEditForm({ food_item: item.food_item, calories: item.calories || '', notes: item.notes || '' })
  }

  async function saveEdit(id: string) {
    setSaving(true)
    await supabase.from('diet_plan_items').update({
      food_item: editForm.food_item,
      calories: editForm.calories || null,
      notes: editForm.notes || null,
    }).eq('id', id)
    setEditingId(null)
    setSaving(false)
    fetchPlan()
  }

  async function deleteItem(id: string) {
    await supabase.from('diet_plan_items').delete().eq('id', id)
    fetchPlan()
  }

  async function addItem(meal: string) {
    if (!newItem.food_item) return
    setSaving(true)
    const mealItems = items.filter(i => i.meal === meal)
    const maxOrder = mealItems.length ? Math.max(...mealItems.map(i => i.sort_order)) + 1 : 1
    await supabase.from('diet_plan_items').insert({
      profile,
      meal,
      food_item: newItem.food_item,
      calories: newItem.calories || null,
      notes: newItem.notes || null,
      sort_order: maxOrder,
    })
    setNewItem({ food_item: '', calories: '', notes: '' })
    setAddingMeal(null)
    setSaving(false)
    fetchPlan()
  }

  return (
    <div className="space-y-3">
      {/* Dynamic Couple Portion Split Helper Card */}
      <div className="glow-card p-4 bg-[#fdf8ee] border border-amber-850/20 space-y-2">
        <h3 className="font-black text-sm text-[#8b5a2b] flex items-center gap-1">🍽️ Shared Meal Portion Sync</h3>
        <p className="text-xs text-[#8b6543] leading-relaxed">
          When cooking shared meals (like lunch or dinner), prepare a single combined batch and distribute using your personal target sync ratio:
        </p>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="p-2.5 rounded-xl bg-[#faf3e0] border border-[#c4a068]/30 text-center">
            <span className="text-xs text-[#8b6543] block">💪 Talha (2500 kcal)</span>
            <span className="text-lg font-black text-[#8b5a2b]">Serve 58%</span>
          </div>
          <div className="p-2.5 rounded-xl bg-[#f5ead0] border border-[#c4a068]/30 text-center">
            <span className="text-xs text-[#8b6543] block">🌸 Meemo (1800 kcal)</span>
            <span className="text-lg font-black text-[#6b4423]">Serve 42%</span>
          </div>
        </div>
      </div>

      {MEAL_SECTIONS.map(({ key, emoji, color, bg }) => {
        const mealItems = items.filter(i => i.meal === key)
        return (
          <div key={key} className="space-y-2">
            {/* Section header */}
            <div className={`flex items-center justify-between px-3 py-2 rounded-xl border ${bg}`}>
              <span className={`font-black text-sm ${color}`}>{emoji} {key}</span>
              <button
                onClick={() => { setAddingMeal(addingMeal === key ? null : key); setNewItem({ food_item: '', calories: '', notes: '' }) }}
                className={`text-xs font-bold px-2 py-1 rounded-lg ${color} bg-white/70 border border-current`}
              >
                + Add
              </button>
            </div>

            {/* Items */}
            {mealItems.length === 0 && addingMeal !== key && (
              <div className="text-xs text-[#7a5c3e] text-center py-1">Nothing planned</div>
            )}
            {mealItems.map(item => (
              <div key={item.id} className="glow-card p-3">
                {editingId === item.id ? (
                  <div className="space-y-2">
                    <input value={editForm.food_item} onChange={e => setEditForm({ ...editForm, food_item: e.target.value })} placeholder="Food item" className="text-sm font-bold" />
                    <div className="grid grid-cols-2 gap-2">
                      <input value={editForm.calories} onChange={e => setEditForm({ ...editForm, calories: e.target.value })} placeholder="Calories" className="text-sm" />
                      <input value={editForm.notes} onChange={e => setEditForm({ ...editForm, notes: e.target.value })} placeholder="Notes" className="text-sm" />
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => saveEdit(item.id)} disabled={saving} className="glow-btn text-xs px-3 py-1.5 flex items-center gap-1"><Check size={12} /> Save</button>
                      <button onClick={() => setEditingId(null)} className="glow-btn-outline text-xs px-3 py-1.5 flex items-center gap-1"><X size={12} /> Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold text-[#3d2b1a] text-sm">{item.food_item}</div>
                      <div className="flex gap-2 mt-0.5">
                        {item.calories && <span className="text-xs font-bold text-[#faf3e0] bg-[#8b5a2b] px-2 py-0.5 rounded-full">{item.calories} kcal</span>}
                        {item.notes && <span className="text-xs text-[#8b6543] italic">{item.notes}</span>}
                      </div>
                    </div>
                    <div className="flex gap-1 ml-2 flex-shrink-0">
                      <button onClick={() => startEdit(item)} className="text-[#7a5c3e] hover:text-[#7a5c3e] p-1"><Pencil size={13} /></button>
                      <button onClick={() => deleteItem(item.id)} className="text-[#5c3317] hover:text-[#5c3317] p-1"><Trash2 size={13} /></button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Add form */}
            {addingMeal === key && (
              <div className="glow-card p-3 space-y-2">
                <input value={newItem.food_item} onChange={e => setNewItem({ ...newItem, food_item: e.target.value })} placeholder={`What's planned for ${key.toLowerCase()}?`} className="text-sm font-bold" />
                <div className="grid grid-cols-2 gap-2">
                  <input value={newItem.calories} onChange={e => setNewItem({ ...newItem, calories: e.target.value })} placeholder="Calories" className="text-sm" />
                  <input value={newItem.notes} onChange={e => setNewItem({ ...newItem, notes: e.target.value })} placeholder="Notes" className="text-sm" />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => addItem(key)} disabled={saving} className="glow-btn text-xs px-3 py-1.5 flex items-center gap-1"><Plus size={12} /> Add</button>
                  <button onClick={() => setAddingMeal(null)} className="glow-btn-outline text-xs px-3 py-1.5 flex items-center gap-1"><X size={12} /> Cancel</button>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
