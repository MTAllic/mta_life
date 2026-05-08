'use client'

import { useState, useEffect, useRef } from 'react'
import RestTimer from './RestTimer'
import ExerciseVideoModal from './ExerciseVideoModal'
import { EXERCISE_VIDEOS } from '@/lib/exerciseVideos'
import { supabase } from '@/lib/supabase'

export interface PlanExercise {
  id: string
  profile: string
  day_key: string
  day_label: string
  section: 'warmup' | 'exercise' | 'post'
  exercise_name: string
  sets_reps: string | null
  notes: string | null
  sort_order: number
}

type Phase = 'exercise' | 'rest' | 'done'

function parseSets(setsReps: string | null): number {
  if (!setsReps) return 3
  // Match patterns like "3 × 12", "3x12", "3×12", "3 x 12"
  const match = setsReps.match(/^(\d+)\s*[x×]\s*/i)
  if (match) return parseInt(match[1], 10)
  return 3
}

interface WorkoutModeScreenProps {
  exercises: PlanExercise[]
  profile: string
  onClose: () => void
}

export default function WorkoutModeScreen({ exercises, profile, onClose }: WorkoutModeScreenProps) {
  const [phase, setPhase] = useState<Phase>('exercise')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [completedSets, setCompletedSets] = useState<Record<number, Set<number>>>({})
  const [videoModal, setVideoModal] = useState<{ name: string; url: string } | null>(null)
  const [loggedExercises, setLoggedExercises] = useState<Set<number>>(new Set())

  // Keep screen awake while workout is active
  const wakeLockRef = useRef<WakeLockSentinel | null>(null)
  useEffect(() => {
    if ('wakeLock' in navigator) {
      navigator.wakeLock.request('screen').then(lock => { wakeLockRef.current = lock }).catch(() => {})
    }
    return () => { wakeLockRef.current?.release().catch(() => {}) }
  }, [])

  // Exercise stopwatch
  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    setElapsed(0)
    if (phase === 'exercise') {
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [currentIndex, phase])

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  async function autoLog(index: number) {
    if (loggedExercises.has(index)) return
    const ex = exercises[index]
    const { sets, reps } = (() => {
      const sr = ex.sets_reps
      if (!sr) return { sets: 3, reps: null }
      const m = sr.match(/^(\d+)\s*[x×]\s*(\d+)?/i)
      return m ? { sets: parseInt(m[1]), reps: m[2] ? parseInt(m[2]) : null } : { sets: 3, reps: null }
    })()
    await supabase.from('workout_logs').insert({
      profile,
      date: new Date().toISOString().split('T')[0],
      exercise: ex.exercise_name,
      sets,
      reps,
    })
    setLoggedExercises(prev => new Set([...prev, index]))
  }

  const totalExercises = exercises.length
  const current = exercises[currentIndex]
  const setCount = current ? parseSets(current.sets_reps) : 3
  const doneSets = completedSets[currentIndex] ?? new Set<number>()

  function toggleSet(setIndex: number) {
    setCompletedSets((prev) => {
      const existing = new Set(prev[currentIndex] ?? [])
      if (existing.has(setIndex)) {
        existing.delete(setIndex)
      } else {
        existing.add(setIndex)
      }
      const updated = { ...prev, [currentIndex]: existing }

      if (existing.size >= setCount) {
        autoLog(currentIndex)
        setTimeout(() => setPhase('rest'), 200)
      }

      return updated
    })
  }

  function handleRestComplete() {
    goNext()
  }

  function handleRestSkip() {
    goNext()
  }

  function goNext() {
    if (currentIndex + 1 >= totalExercises) {
      setPhase('done')
    } else {
      setCurrentIndex((i) => i + 1)
      setPhase('exercise')
    }
  }

  const progressPercent = totalExercises > 0
    ? Math.round((currentIndex / totalExercises) * 100)
    : 0

  const videoUrl = current ? EXERCISE_VIDEOS[current.exercise_name] : undefined

  if (phase === 'done') {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6"
        style={{ backgroundColor: '#f0e6c8' }}
      >
        <div className="text-6xl mb-4">🎉</div>
        <h1 className="text-3xl font-black text-[#5c3317] text-center mb-2">
          Workout Complete!
        </h1>
        <p className="text-[#7a5c3e] text-center mb-2">
          You crushed all {totalExercises} exercises!
        </p>
        <p className="text-[#8b6543] text-sm text-center mb-8">
          Amazing effort — you should be proud! 💪
        </p>
        <button className="glow-btn px-8 py-3 text-lg" onClick={onClose}>
          Finish 🏁
        </button>
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ backgroundColor: '#f0e6c8' }}
    >
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-2">
        <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: '#c4a882' }}>
          <div
            className="h-2 rounded-full transition-all"
            style={{ width: `${progressPercent}%`, backgroundColor: '#5c3317' }}
          />
        </div>
        <span className="text-xs font-bold text-[#7a5c3e] whitespace-nowrap">
          {currentIndex + 1} / {totalExercises}
        </span>
        <button
          onClick={onClose}
          className="ml-1 w-8 h-8 rounded-full flex items-center justify-center font-bold text-[#5c3317] hover:bg-[#e8d9bc] transition-all text-lg"
        >
          ×
        </button>
      </div>

      {/* Big timer outside card — always visible at top */}
      {phase === 'exercise' && (
        <div className="text-center py-6">
          <div className="text-8xl font-black text-[#5c3317] font-mono tracking-tight leading-none">
            {formatTime(elapsed)}
          </div>
          <div className="text-xs text-[#7a5c3e] font-semibold uppercase tracking-widest mt-1">⏱ exercise time</div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 pb-8 gap-6">
        {phase === 'rest' ? (
          <div className="w-full max-w-sm">
            <div className="text-center text-sm font-bold text-[#7a5c3e] mb-2 uppercase tracking-widest">
              Great set! Rest up 🧘
            </div>
            <RestTimer
              seconds={60}
              onComplete={handleRestComplete}
              onSkip={handleRestSkip}
            />
          </div>
        ) : (
          <div className="w-full max-w-sm space-y-5">
            {/* Exercise card */}
            <div className="glow-card p-6 text-center">
              <div className="text-3xl font-black text-[#3d2b1a] leading-tight mb-2">
                {current?.exercise_name}
              </div>
              {current?.sets_reps && (
                <div className="inline-block text-sm font-bold text-[#faf3e0] bg-[#8b5a2b] px-3 py-1 rounded-full mb-1">
                  {current.sets_reps}
                </div>
              )}
              {current?.notes && (
                <div className="text-xs text-[#8b6543] italic mt-2">{current.notes}</div>
              )}
              {loggedExercises.has(currentIndex) && (
                <div className="mt-2 text-xs font-bold text-[#5c7a3a]">✓ Logged automatically</div>
              )}
            </div>

            {/* Set checkboxes */}
            <div>
              <div className="text-xs font-bold text-[#7a5c3e] uppercase tracking-widest mb-2 text-center">
                Mark sets complete
              </div>
              <div className="flex gap-3 justify-center flex-wrap">
                {Array.from({ length: setCount }).map((_, si) => {
                  const done = doneSets.has(si)
                  return (
                    <button
                      key={si}
                      onClick={() => toggleSet(si)}
                      className="w-14 h-14 rounded-2xl font-black text-lg transition-all active:scale-95"
                      style={{
                        backgroundColor: done ? '#5c3317' : '#faf3e0',
                        color: done ? '#faf3e0' : '#5c3317',
                        border: `2px solid ${done ? '#5c3317' : 'rgba(180,140,80,0.5)'}`,
                        boxShadow: done ? '0 2px 8px rgba(92,51,23,0.3)' : 'none',
                      }}
                    >
                      {done ? '✓' : si + 1}
                    </button>
                  )
                })}
              </div>
              {doneSets.size > 0 && doneSets.size < setCount && (
                <div className="text-center text-xs text-[#7a5c3e] mt-2">
                  {doneSets.size} of {setCount} sets done
                </div>
              )}
            </div>

            {/* Video button */}
            {videoUrl && (
              <button
                onClick={() => setVideoModal({ name: current.exercise_name, url: videoUrl })}
                className="glow-btn-outline text-sm px-4 py-2 mx-auto block"
              >
                🎬 Watch Demo
              </button>
            )}

            {/* Skip exercise */}
            <div className="text-center">
              <button
                onClick={goNext}
                className="text-xs text-[#7a5c3e] underline underline-offset-2"
              >
                Skip this exercise →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Video modal */}
      {videoModal && (
        <ExerciseVideoModal
          name={videoModal.name}
          url={videoModal.url}
          onClose={() => setVideoModal(null)}
        />
      )}
    </div>
  )
}
