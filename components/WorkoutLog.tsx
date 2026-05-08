'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Profile, WorkoutLog as WL } from '@/lib/types'
import { format } from 'date-fns'
import ProfileToggle from './ProfileToggle'
import WorkoutPlan from './WorkoutPlan'
import { Trash2 } from 'lucide-react'

const TALHA_EXERCISES: Record<string, string[]> = {
  'MON — Chest + Tris': ['Incline Barbell Press','Flat Barbell Bench Press','Decline DB Press','Cable Fly (High→Low)','Skullcrushers','Tricep Pushdown','Overhead Tricep Ext.','10 min Incline Walk'],
  'TUE — Back + Bis': ['Deadlift (dead stop)','Pull-ups / Lat Pulldown','Seated Cable Row','Single-Arm DB Row','Straight-Arm Pulldown','Barbell Curl','Incline DB Curl','Hammer Curl','10 min Incline Walk'],
  'WED — Shoulders': ['Overhead Barbell Press','Cable Face Pulls','Rear Delt Fly (bent)','DB Lateral Raises','Cable Lateral Raise','DB Front Raise','Barbell Shrugs','10 min Incline Walk'],
  'THU — Legs': ['Barbell Back Squat','Romanian Deadlift','Leg Press','Leg Extension','Leg Curl','Bulgarian Split Squat','Standing Calf Raise','Seated Calf Raise','10 min Incline Walk'],
  'FRI — Chest + Tris': ['Incline DB Press','Flat DB Press','Cable Fly (Low→High)','Chest Dips','Pec Deck / Machine Fly','Tricep Dips','Overhead Tricep Ext.','Tricep Pushdown','10 min Incline Walk'],
  'SAT — Back + Bis': ['Chest-Supported Row','Wide Grip Pulldown','Cable Row (close grip)','Single-Arm Cable Row','Straight-Arm Pulldown','EZ Bar Curl','Cable Curl','Concentration Curl','Wrist Curl (barbell)','Reverse Curl','10 min Incline Walk'],
  'Other': ['Cardio','Stretching','Other'],
}

const MEEMO_EXERCISES: Record<string, string[]> = {
  'MON — Lower Body + Glutes': ['Goblet Squat','Romanian Deadlift (DB)','Hip Thrust (Bodyweight)','Leg Press (light)','Seated Calf Raise'],
  'TUE — Posture + Upper Body': ['Band Pull-Apart','Seated Row (cable/machine)','Lat Pulldown','DB Shoulder Press','Face Pulls'],
  'WED — Active Recovery': ['30-min Brisk Walk','Cat-Cow Stretch','Hip Flexor Stretch','Chest Opener Stretch'],
  'THU — Full Body Strength': ['Dumbbell Deadlift','Incline DB Press','Step-Ups (DB)','Single-Arm DB Row','Plank'],
  'FRI — Glutes + Core': ['Hip Thrust (with DB)','Cable Kickback','Sumo Squat','Dead Bug','Bird Dog'],
  'SAT — Upper Body + Arms': ['DB Chest Press','Assisted Pull-Up / Lat Pulldown','DB Bicep Curl','Tricep Pushdown (cable)','Reverse Fly (DB)'],
  'Other': ['30-min Walk','Stretching','Other'],
}

export default function WorkoutLog() {
  const [profile, setProfile] = useState<Profile>('talha')
  const [subTab, setSubTab] = useState<'plan' | 'log'>('plan')
  const [logs, setLogs] = useState<WL[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [selectedGroup, setSelectedGroup] = useState('')

  const [form, setForm] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    exercise: '',
    sets: '',
    reps: '',
    duration_minutes: '',
    notes: '',
  })

  const exercises = profile === 'talha' ? TALHA_EXERCISES : MEEMO_EXERCISES
  const groups = Object.keys(exercises)

  useEffect(() => {
    if (subTab === 'log') fetchLogs()
    setSelectedGroup('')
    setForm(f => ({ ...f, exercise: '' }))
  }, [profile, subTab])

  async function fetchLogs() {
    setLoading(true)
    const { data } = await supabase
      .from('workout_logs')
      .select('*')
      .eq('profile', profile)
      .order('date', { ascending: false })
      .limit(20)
    setLogs(data || [])
    setLoading(false)
  }

  async function saveLog() {
    if (!form.exercise) return
    setSaving(true)
    await supabase.from('workout_logs').insert({
      profile,
      date: form.date,
      exercise: form.exercise,
      sets: form.sets ? parseInt(form.sets) : null,
      reps: form.reps ? parseInt(form.reps) : null,
      duration_minutes: form.duration_minutes ? parseInt(form.duration_minutes) : null,
      notes: form.notes || null,
    })
    setForm({ date: format(new Date(), 'yyyy-MM-dd'), exercise: '', sets: '', reps: '', duration_minutes: '', notes: '' })
    setSelectedGroup('')
    setShowForm(false)
    setSaving(false)
    fetchLogs()
  }

  async function deleteLog(id: string) {
    await supabase.from('workout_logs').delete().eq('id', id)
    fetchLogs()
  }

  return (
    <div className="space-y-4">
      <ProfileToggle profile={profile} setProfile={(p) => { setProfile(p); setSubTab('plan') }} />

      {/* Sub-tabs */}
      <div className="flex gap-2 rounded-2xl p-1.5">
        <button
          onClick={() => setSubTab('plan')}
          className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
            subTab === 'plan'
              ? 'bg-[#8b5a2b] text-[#faf3e0] shadow-sm'
              : 'text-[#7a5c3e]'
          }`}
        >
          📋 Plan
        </button>
        <button
          onClick={() => setSubTab('log')}
          className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
            subTab === 'log'
              ? 'bg-[#8b5a2b] text-[#faf3e0] shadow-sm'
              : 'text-[#7a5c3e]'
          }`}
        >
          ✍️ Log
        </button>
      </div>

      {/* Plan tab */}
      {subTab === 'plan' && <WorkoutPlan profile={profile} />}

      {/* Log tab */}
      {subTab === 'log' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-black text-[#5c3317]">
              {profile === 'talha' ? '💪 Talha' : '🌸 Meemo'}&apos;s Workout Log
            </h2>
            <button className="glow-btn text-sm px-4 py-2" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ Log Workout'}
            </button>
          </div>

          {showForm && (
            <div className="glow-card p-5 space-y-3">
              <h3 className="font-bold text-[#5c3317]">New Workout Entry</h3>
              <div>
                <label>Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div>
                <label>Day / Muscle Group</label>
                <select value={selectedGroup} onChange={(e) => { setSelectedGroup(e.target.value); setForm({ ...form, exercise: '' }) }}>
                  <option value="">Select day...</option>
                  {groups.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              {selectedGroup && (
                <div>
                  <label>Exercise</label>
                  <select value={form.exercise} onChange={(e) => setForm({ ...form, exercise: e.target.value })}>
                    <option value="">Select exercise...</option>
                    {exercises[selectedGroup].map((e) => <option key={e} value={e}>{e}</option>)}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label>Sets</label>
                  <input type="number" placeholder="—" value={form.sets} onChange={(e) => setForm({ ...form, sets: e.target.value })} />
                </div>
                <div>
                  <label>Reps</label>
                  <input type="number" placeholder="—" value={form.reps} onChange={(e) => setForm({ ...form, reps: e.target.value })} />
                </div>
                <div>
                  <label>Mins</label>
                  <input type="number" placeholder="—" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })} />
                </div>
              </div>
              <div>
                <label>Notes (optional)</label>
                <textarea rows={2} placeholder="How did it feel?" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <button className="glow-btn w-full" onClick={saveLog} disabled={saving}>
                {saving ? 'Saving...' : 'Save Workout 💪'}
              </button>
            </div>
          )}

          {loading ? (
            <div className="text-center text-[#5c3317] py-8 animate-pulse">Loading...</div>
          ) : logs.length === 0 ? (
            <div className="glow-card p-8 text-center text-[#7a5c3e]">No workouts logged yet 🏋️</div>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => (
                <div key={log.id} className="glow-card p-4 flex justify-between items-start">
                  <div>
                    <div className="font-bold text-[#5c3317]">{log.exercise}</div>
                    <div className="text-xs text-[#7a5c3e] mt-0.5">{log.date}</div>
                    <div className="text-sm text-[#7a5c3e] mt-1 flex gap-3">
                      {log.sets && <span>{log.sets} sets</span>}
                      {log.reps && <span>{log.reps} reps</span>}
                      {log.duration_minutes && <span>{log.duration_minutes} min</span>}
                    </div>
                    {log.notes && <div className="text-xs text-[#8b6543] mt-1 italic">{log.notes}</div>}
                  </div>
                  <button onClick={() => deleteLog(log.id)} className="text-[#5c3317] hover:text-[#5c3317] transition-colors p-1">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
