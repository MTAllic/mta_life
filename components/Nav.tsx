'use client'

import { Tab } from '@/app/page'
import { LayoutDashboard, Dumbbell, Salad, Star, BookOpen } from 'lucide-react'

const tabs = [
  { key: 'dashboard', label: 'Home',    icon: LayoutDashboard },
  { key: 'workout',   label: 'Workout', icon: Dumbbell },
  { key: 'diet',      label: 'Diet',    icon: Salad },
  { key: 'points',    label: 'Points',  icon: Star },
  { key: 'learn',     label: 'Learn',   icon: BookOpen },
] as const

export default function Nav({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      <div className="max-w-2xl mx-auto px-4 pb-4">
        <div style={{ background: '#faf3e0', border: '1px solid rgba(180,140,80,0.4)', borderRadius: '8px', padding: '6px', boxShadow: '2px 2px 0px rgba(80,50,20,0.2)' }} className="flex justify-around items-center">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex flex-col items-center gap-0.5 px-2 py-2 rounded-xl transition-all text-xs font-semibold ${
                tab === key
                  ? 'bg-[#8b5a2b] text-[#faf3e0] shadow-md'
                  : 'text-[#4a2810] hover:text-[#8b5a2b]'
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
