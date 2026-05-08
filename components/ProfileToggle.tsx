'use client'

import { Profile } from '@/lib/types'

export default function ProfileToggle({
  profile,
  setProfile,
}: {
  profile: Profile
  setProfile: (p: Profile) => void
}) {
  return (
    <div className="flex gap-2 mb-4">
      <button
        onClick={() => setProfile('talha')}
        className={`flex-1 py-2 rounded-2xl font-bold text-sm transition-all ${
          profile === 'talha'
            ? 'bg-[#8b5a2b] text-[#faf3e0] shadow-md border border-[#6b3f1a]'
            : 'text-[#4a2810] border border-[#c4a068]'
        }`}
        style={profile !== 'talha' ? { background: 'rgba(139,90,43,0.1)' } : {}}
      >
        💪 Talha
      </button>
      <button
        onClick={() => setProfile('meemo')}
        className={`flex-1 py-2 rounded-2xl font-bold text-sm transition-all ${
          profile === 'meemo'
            ? 'bg-[#6b4423] text-[#faf3e0] shadow-md border border-[#4a2f14]'
            : 'text-[#4a2810] border border-[#c4a068]'
        }`}
        style={profile !== 'meemo' ? { background: 'rgba(120,100,70,0.1)' } : {}}
      >
        🌸 Meemo
      </button>
    </div>
  )
}
