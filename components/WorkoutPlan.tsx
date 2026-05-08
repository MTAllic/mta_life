'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Profile } from '@/lib/types'
import { Pencil, Check, X, Plus, Trash2 } from 'lucide-react'
import ExerciseVideoModal from './ExerciseVideoModal'
import WorkoutModeScreen from './WorkoutModeScreen'
import { EXERCISE_VIDEOS } from '@/lib/exerciseVideos'
import { format } from 'date-fns'

interface PlanExercise {
  id: string
  profile: Profile
  day_key: string
  day_label: string
  section: 'warmup' | 'exercise' | 'post'
  exercise_name: string
  sets_reps: string | null
  notes: string | null
  sort_order: number
}

function parseSetsReps(setsReps: string | null): { sets: number; reps: number | null } {
  if (!setsReps) return { sets: 3, reps: null }
  const match = setsReps.match(/^(\d+)\s*[x×]\s*(\d+)?/i)
  if (match) {
    return {
      sets: parseInt(match[1], 10),
      reps: match[2] ? parseInt(match[2], 10) : null,
    }
  }
  return { sets: 3, reps: null }
}

const DAYS = ['mon','tue','wed','thu','fri','sat']

const DAY_LABELS: Record<string, { talha: string; meemo: string }> = {
  mon: { talha: 'MON — Chest + Tris',    meemo: 'MON — Lower Body + Glutes' },
  tue: { talha: 'TUE — Back + Bis',       meemo: 'TUE — Posture + Upper Body' },
  wed: { talha: 'WED — Shoulders',        meemo: 'WED — Active Recovery' },
  thu: { talha: 'THU — Legs',             meemo: 'THU — Full Body Strength' },
  fri: { talha: 'FRI — Chest + Tris',     meemo: 'FRI — Glutes + Core' },
  sat: { talha: 'SAT — Back + Bis',       meemo: 'SAT — Upper Body + Arms' },
}

const SECTIONS: { key: 'warmup' | 'exercise' | 'post'; label: string; emoji: string; color: string; bg: string }[] = [
  { key: 'warmup',   label: 'Warm-Up',      emoji: '🤸', color: 'text-[#5c7a3a]', bg: 'border-[#5c7a3a]/30' },
  { key: 'exercise', label: 'Exercises',    emoji: '🏋️', color: 'text-[#4a2810]', bg: 'border-[#8b5a2b]/30' },
  { key: 'post',     label: 'Post-Workout', emoji: '🧘', color: 'text-[#8b4a1a]', bg: 'border-[#8b4a1a]/30' },
]

export default function WorkoutPlan({ profile }: { profile: Profile }) {
  const [exercises, setExercises] = useState<PlanExercise[]>([])
  const [selectedDay, setSelectedDay] = useState('mon')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ exercise_name: '', sets_reps: '', notes: '' })
  const [addingSection, setAddingSection] = useState<'warmup' | 'exercise' | 'post' | null>(null)
  const [newEx, setNewEx] = useState({ exercise_name: '', sets_reps: '', notes: '' })
  const [saving, setSaving] = useState(false)
  const [quickLogging, setQuickLogging] = useState<string | null>(null)
  const [videoModal, setVideoModal] = useState<{ name: string; url: string } | null>(null)
  const [workoutModeActive, setWorkoutModeActive] = useState(false)

  useEffect(() => {
    fetchPlan()
  }, [profile])

  async function fetchPlan() {
    const { data } = await supabase
      .from('workout_plan_exercises')
      .select('*')
      .eq('profile', profile)
      .order('day_key')
      .order('sort_order')
    setExercises(data || [])
  }

  function startEdit(ex: PlanExercise) {
    setEditingId(ex.id)
    setEditForm({ exercise_name: ex.exercise_name, sets_reps: ex.sets_reps || '', notes: ex.notes || '' })
  }

  async function saveEdit(id: string) {
    setSaving(true)
    await supabase.from('workout_plan_exercises').update({
      exercise_name: editForm.exercise_name,
      sets_reps: editForm.sets_reps || null,
      notes: editForm.notes || null,
    }).eq('id', id)
    setEditingId(null)
    setSaving(false)
    fetchPlan()
  }

  async function deleteEx(id: string) {
    await supabase.from('workout_plan_exercises').delete().eq('id', id)
    fetchPlan()
  }

  async function quickLogExercise(ex: PlanExercise) {
    setQuickLogging(ex.id)
    const { sets, reps } = parseSetsReps(ex.sets_reps)
    await supabase.from('workout_logs').insert({
      profile,
      date: format(new Date(), 'yyyy-MM-dd'),
      exercise: ex.exercise_name,
      sets,
      reps,
    })
    setQuickLogging(null)
  }

  async function moveExercise(ex: PlanExercise, direction: 'up' | 'down') {
    const sectionItems = exercises
      .filter(e => e.day_key === ex.day_key && e.section === ex.section)
      .sort((a, b) => a.sort_order - b.sort_order)
    const idx = sectionItems.findIndex(e => e.id === ex.id)
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= sectionItems.length) return
    const other = sectionItems[swapIdx]
    await Promise.all([
      supabase.from('workout_plan_exercises').update({ sort_order: other.sort_order }).eq('id', ex.id),
      supabase.from('workout_plan_exercises').update({ sort_order: ex.sort_order }).eq('id', other.id),
    ])
    fetchPlan()
  }

  async function addExercise(section: 'warmup' | 'exercise' | 'post') {
    if (!newEx.exercise_name) return
    setSaving(true)
    const dayLabel = DAY_LABELS[selectedDay][profile]
    const sectionItems = exercises.filter(e => e.day_key === selectedDay && e.section === section)
    const maxOrder = sectionItems.length ? Math.max(...sectionItems.map(e => e.sort_order)) + 1 : 1
    await supabase.from('workout_plan_exercises').insert({
      profile,
      day_key: selectedDay,
      day_label: dayLabel,
      section,
      exercise_name: newEx.exercise_name,
      sets_reps: newEx.sets_reps || null,
      notes: newEx.notes || null,
      sort_order: maxOrder,
    })
    setNewEx({ exercise_name: '', sets_reps: '', notes: '' })
    setAddingSection(null)
    setSaving(false)
    fetchPlan()
  }

  const dayItems = exercises.filter(e => e.day_key === selectedDay)

  return (
    <div className="space-y-4">
      {/* Day selector */}
      <div className="grid grid-cols-6 gap-1.5">
        {DAYS.map((d) => (
          <button
            key={d}
            onClick={() => { setSelectedDay(d); setEditingId(null); setAddingSection(null) }}
            className={`py-2 rounded-xl text-xs font-bold uppercase transition-all ${
              selectedDay === d
                ? profile === 'talha'
                  ? 'bg-[#8b5a2b] text-[#faf3e0] shadow-sm'
                  : 'bg-[#6b4423] text-[#faf3e0] shadow-sm'
                : 'bg-[#efe8d5] text-[#4a2810] border border-[#c4a068]'
            }`}
          >
            {d.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Day label + Start Workout */}
      <div className={`glow-card px-4 py-3 flex items-center justify-between font-black text-sm ${profile === 'talha' ? 'text-[#4a2810]' : 'text-[#5c3317]'}`}>
        <span>{DAY_LABELS[selectedDay][profile]}</span>
        {dayItems.length > 0 && (
          <button
            onClick={() => setWorkoutModeActive(true)}
            className="glow-btn text-xs px-3 py-1.5"
          >
            ▶ Start Workout
          </button>
        )}
      </div>

      {/* Sections */}
      {SECTIONS.map(({ key, label, emoji, color, bg }) => {
        const items = dayItems.filter(e => e.section === key).sort((a, b) => a.sort_order - b.sort_order)
        return (
          <div key={key} className="space-y-2">
            {/* Section header */}
            <div className={`flex items-center justify-between px-3 py-2 rounded-xl border ${bg}`}>
              <span className={`font-black text-sm ${color}`}>{emoji} {label}</span>
              <button
                onClick={() => { setAddingSection(addingSection === key ? null : key); setNewEx({ exercise_name: '', sets_reps: '', notes: '' }) }}
                className={`text-xs font-bold px-2 py-1 rounded-lg ${color} bg-white/70 border border-current`}
              >
                + Add
              </button>
            </div>

            {/* Items */}
            {items.length === 0 && (
              <div className="text-xs text-[#7a5c3e] text-center py-2">Nothing here yet</div>
            )}
            {items.map((ex) => (
              <div key={ex.id} className="glow-card p-3">
                {editingId === ex.id ? (
                  <div className="space-y-2">
                    <input value={editForm.exercise_name} onChange={e => setEditForm({ ...editForm, exercise_name: e.target.value })} placeholder="Exercise name" className="text-sm font-bold" />
                    <div className="grid grid-cols-2 gap-2">
                      <input value={editForm.sets_reps} onChange={e => setEditForm({ ...editForm, sets_reps: e.target.value })} placeholder="Sets × Reps" className="text-sm" />
                      <input value={editForm.notes} onChange={e => setEditForm({ ...editForm, notes: e.target.value })} placeholder="Notes" className="text-sm" />
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => saveEdit(ex.id)} disabled={saving} className="glow-btn text-xs px-3 py-1.5 flex items-center gap-1"><Check size={12} /> Save</button>
                      <button onClick={() => setEditingId(null)} className="glow-btn-outline text-xs px-3 py-1.5 flex items-center gap-1"><X size={12} /> Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-start">
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-[#5c3317] text-sm">{ex.exercise_name}</div>
                      <div className="flex gap-2 mt-1 flex-wrap">
                        {ex.sets_reps && <span className="text-xs font-bold text-[#faf3e0] bg-[#8b5a2b] px-2 py-0.5 rounded-full">{ex.sets_reps}</span>}
                        {ex.notes && <span className="text-xs text-[#8b6543] italic">{ex.notes}</span>}
                      </div>
                    </div>
                    <div className="flex gap-1 ml-2 flex-shrink-0 items-center">
                      {/* Up/Down reorder */}
                      <div className="flex flex-col gap-0.5">
                        <button
                          onClick={() => moveExercise(ex, 'up')}
                          disabled={items.indexOf(ex) === 0}
                          className="text-[#8b6543] hover:text-[#5c3317] disabled:opacity-20 leading-none"
                          style={{ fontSize: 10 }}
                        >▲</button>
                        <button
                          onClick={() => moveExercise(ex, 'down')}
                          disabled={items.indexOf(ex) === items.length - 1}
                          className="text-[#8b6543] hover:text-[#5c3317] disabled:opacity-20 leading-none"
                          style={{ fontSize: 10 }}
                        >▼</button>
                      </div>
                      {EXERCISE_VIDEOS[ex.exercise_name] && (
                        <button
                          onClick={() => setVideoModal({ name: ex.exercise_name, url: EXERCISE_VIDEOS[ex.exercise_name] })}
                          className="text-sm px-1.5 py-0.5 rounded-lg text-[#8b5a2b] hover:bg-[#e8d9bc] transition-all"
                          title="Watch video"
                        >
                          🎬
                        </button>
                      )}
                      <button
                        onClick={() => quickLogExercise(ex)}
                        disabled={quickLogging === ex.id}
                        className="text-xs font-bold px-2 py-0.5 rounded-lg transition-all"
                        style={{ backgroundColor: '#e8f0dc', color: '#5c7a3a', border: '1px solid #5c7a3a50' }}
                        title="Quick log this exercise"
                      >
                        {quickLogging === ex.id ? '...' : '✓'}
                      </button>
                      <button onClick={() => startEdit(ex)} className="text-[#7a5c3e] hover:text-[#7a5c3e] p-1"><Pencil size={13} /></button>
                      <button onClick={() => deleteEx(ex.id)} className="text-[#5c3317] hover:text-[#5c3317] p-1"><Trash2 size={13} /></button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Add form for this section */}
            {addingSection === key && (
              <div className="glow-card p-3 space-y-2">
                <input value={newEx.exercise_name} onChange={e => setNewEx({ ...newEx, exercise_name: e.target.value })} placeholder="Exercise name" className="text-sm font-bold" />
                <div className="grid grid-cols-2 gap-2">
                  <input value={newEx.sets_reps} onChange={e => setNewEx({ ...newEx, sets_reps: e.target.value })} placeholder="Sets × Reps" className="text-sm" />
                  <input value={newEx.notes} onChange={e => setNewEx({ ...newEx, notes: e.target.value })} placeholder="Notes" className="text-sm" />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => addExercise(key)} disabled={saving} className="glow-btn text-xs px-3 py-1.5 flex items-center gap-1"><Plus size={12} /> Add</button>
                  <button onClick={() => setAddingSection(null)} className="glow-btn-outline text-xs px-3 py-1.5 flex items-center gap-1"><X size={12} /> Cancel</button>
                </div>
              </div>
            )}
          </div>
        )
      })}

      {/* Video modal */}
      {videoModal && (
        <ExerciseVideoModal
          name={videoModal.name}
          url={videoModal.url}
          onClose={() => setVideoModal(null)}
        />
      )}

      {/* Workout mode */}
      {workoutModeActive && (
        <WorkoutModeScreen
          exercises={[...dayItems].sort((a, b) => {
            const sectionOrder = { warmup: 0, exercise: 1, post: 2 }
            const sd = sectionOrder[a.section] - sectionOrder[b.section]
            return sd !== 0 ? sd : a.sort_order - b.sort_order
          })}
          profile={profile}
          onClose={() => setWorkoutModeActive(false)}
        />
      )}
    </div>
  )
}
