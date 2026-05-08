export interface Badge {
  key: string
  name: string
  emoji: string
  threshold: number
  desc: string
}

export const MEEMO_BADGES: Badge[] = [
  {
    key: 'first_glow',
    name: 'First Glow',
    emoji: '✨',
    threshold: 50,
    desc: 'Earned your first 50 points — your journey begins!',
  },
  {
    key: 'sunshine_steps',
    name: 'Sunshine Steps',
    emoji: '☀️',
    threshold: 100,
    desc: 'Reached 100 points — shining brighter every day!',
  },
  {
    key: 'petal_power',
    name: 'Petal Power',
    emoji: '🌸',
    threshold: 200,
    desc: '200 points of pure bloom — keep blossoming!',
  },
  {
    key: 'sweet_hustle',
    name: 'Sweet Hustle',
    emoji: '🍯',
    threshold: 300,
    desc: '300 points — your dedication is as sweet as honey!',
  },
  {
    key: 'golden_goddess',
    name: 'Golden Goddess',
    emoji: '👑',
    threshold: 350,
    desc: '350 points — royally radiant and unstoppable!',
  },
  {
    key: 'glowing_queen',
    name: 'Glowing Queen',
    emoji: '💫',
    threshold: 500,
    desc: '500 points — your glow is legendary, Queen!',
  },
  {
    key: 'bloom_champion',
    name: 'Bloom Champion',
    emoji: '🌺',
    threshold: 600,
    desc: '600 points — a champion in full bloom!',
  },
  {
    key: 'wellness_warrior',
    name: 'Wellness Warrior',
    emoji: '🌿',
    threshold: 700,
    desc: '700 points — a true warrior of wellness!',
  },
  {
    key: 'diamond_darling',
    name: 'Diamond Darling',
    emoji: '💎',
    threshold: 1000,
    desc: '1000 points — precious, brilliant, and unstoppable!',
  },
  {
    key: 'legend_of_light',
    name: 'Legend of Light',
    emoji: '🌟',
    threshold: 1500,
    desc: '1500 points — a living legend of light and wellness!',
  },
  {
    key: 'butterfly_effect',
    name: 'Butterfly Effect',
    emoji: '🦋',
    threshold: 2000,
    desc: '2000 points — fully transformed, absolutely beautiful!',
  },
  {
    key: 'rose_gold',
    name: 'Rose Gold',
    emoji: '🌹',
    threshold: 2500,
    desc: '2500 points — rare, precious, and pure dedication!',
  },
  {
    key: 'cosmic_queen',
    name: 'Cosmic Queen',
    emoji: '🌙',
    threshold: 3000,
    desc: '3000 points — your energy is out of this world!',
  },
  {
    key: 'soft_power',
    name: 'Soft Power',
    emoji: '🕊️',
    threshold: 3500,
    desc: '3500 points — quiet strength, loud results!',
  },
  {
    key: 'forever_glowing',
    name: 'Forever Glowing',
    emoji: '🔥',
    threshold: 5000,
    desc: '5000 points — the ultimate achiever. Forever and always glowing!',
  },
]

// Talha badges — based on total workout count
export const TALHA_BADGES: Badge[] = [
  { key: 'first_rep',       name: 'First Rep',        emoji: '🏋️', threshold: 1,   desc: 'First workout logged!' },
  { key: 'warming_up',      name: 'Warming Up',       emoji: '🔥', threshold: 5,   desc: '5 workouts done' },
  { key: 'iron_start',      name: 'Iron Start',       emoji: '💪', threshold: 10,  desc: '10 workouts — you mean business' },
  { key: 'grind_mode',      name: 'Grind Mode',       emoji: '⚙️', threshold: 20,  desc: '20 workouts — locked in' },
  { key: 'consistency_king',name: 'Consistency King', emoji: '👑', threshold: 30,  desc: '30 workouts — showing up matters' },
  { key: 'iron_will',       name: 'Iron Will',        emoji: '🪨', threshold: 50,  desc: '50 workouts — unbreakable' },
  { key: 'beast_mode',      name: 'Beast Mode',       emoji: '🦁', threshold: 75,  desc: '75 workouts — absolute beast' },
  { key: 'century_strong',  name: 'Century Strong',   emoji: '💯', threshold: 100, desc: '100 workouts — legendary' },
  { key: 'iron_legend',     name: 'Iron Legend',      emoji: '🏆', threshold: 150, desc: '150 workouts — hall of fame' },
  { key: 'forever_strong',  name: 'Forever Strong',   emoji: '⚡', threshold: 200, desc: '200 workouts — nothing stops you' },
]
