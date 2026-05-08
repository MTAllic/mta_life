export type Profile = 'talha' | 'meemo'

export interface WorkoutLog {
  id: string
  profile: Profile
  date: string
  exercise: string
  sets?: number
  reps?: number
  duration_minutes?: number
  notes?: string
  created_at: string
}

export interface DietLog {
  id: string
  profile: Profile
  date: string
  meal: string
  food_item: string
  calories?: number
  notes?: string
  created_at: string
}

export interface HabitLog {
  id: string
  date: string
  habit_key: string
  habit_label: string
  quantity?: number
  points_earned: number
  created_at: string
}

export interface PointsTransaction {
  id: string
  date: string
  type: 'earn' | 'redeem'
  points: number
  description: string
  created_at: string
}

export interface Reward {
  id: string
  title: string
  description: string
  points_required: number
  is_active: boolean
  created_at: string
}

export interface RewardClaim {
  id: string
  reward_id: string
  reward_title: string
  points_spent: number
  claimed_at: string
}

export const HABITS = [
  { key: 'water_1l', label: 'Water — 1 Litre', points: 15, unit: 'litre', max_per_day: 4 },
  { key: 'exercise_workout', label: 'Workout / Exercise', points: 30, unit: null, max_per_day: 1 },
  { key: 'healthy_meal', label: 'Healthy Meal', points: 20, unit: null, max_per_day: 3 },
  { key: 'posture_exercise', label: 'Posture Exercise', points: 25, unit: null, max_per_day: 1 },
  { key: 'face_routine', label: 'Face Routine', points: 20, unit: null, max_per_day: 2 },
  { key: 'steps_10k', label: '10,000 Steps', points: 25, unit: null, max_per_day: 1 },
  { key: 'no_junk', label: 'No Junk Food Day', points: 30, unit: null, max_per_day: 1 },
  { key: 'sleep_8h', label: '8 Hours Sleep', points: 20, unit: null, max_per_day: 1 },
  { key: 'micro_learning', label: '🎥 Micro Learning — Educational YouTube Video', points: 5, unit: null, max_per_day: 2 },
  { key: 'course_lesson', label: '📚 Course Lesson Completed', points: 25, unit: null, max_per_day: 5 },
  { key: 'course_completed', label: '🎓 Full Course Completed', points: 100, unit: null, max_per_day: 1 },
  { key: 'read_20_pages', label: '📖 Read 20 Pages', points: 20, unit: null, max_per_day: 3 },
  { key: 'streak_3day', label: '🔥 3-Day Streak Bonus', points: 50, unit: null, max_per_day: 1 },
  { key: 'perfect_day', label: '⭐ Perfect Day — All Core Habits Done', points: 30, unit: null, max_per_day: 1 },
]
