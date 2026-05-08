'use client'

import { MEEMO_BADGES } from '@/lib/badges'

interface BadgeDisplayProps {
  totalPoints: number
}

const MINI = 'https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images/ranked-mini-crests/'

const TIERS = [
  { name: 'Iron',        svg: `${MINI}iron.svg`,        glow: '#6878a0', glowRgba: 'rgba(100,110,160,0.55)', color: '#8898c8', text: '#3a4060' },
  { name: 'Bronze',      svg: `${MINI}bronze.svg`,      glow: '#c87832', glowRgba: 'rgba(200,120,50,0.6)',   color: '#e8a045', text: '#7a3e10' },
  { name: 'Silver',      svg: `${MINI}silver.svg`,      glow: '#8898c8', glowRgba: 'rgba(140,160,210,0.6)',  color: '#c0d0f0', text: '#3a4870' },
  { name: 'Gold',        svg: `${MINI}gold.svg`,        glow: '#d4a800', glowRgba: 'rgba(220,175,0,0.65)',   color: '#ffe040', text: '#7a5500' },
  { name: 'Emerald',     svg: `${MINI}emerald.svg`,     glow: '#00b870', glowRgba: 'rgba(0,185,110,0.65)',   color: '#40e898', text: '#005838' },
  { name: 'Platinum',    svg: `${MINI}platinum.svg`,    glow: '#00c8a0', glowRgba: 'rgba(0,200,160,0.65)',   color: '#40e8c8', text: '#005848' },
  { name: 'Diamond',     svg: `${MINI}diamond.svg`,     glow: '#3090ff', glowRgba: 'rgba(50,140,255,0.7)',   color: '#80c0ff', text: '#002880' },
  { name: 'Master',      svg: `${MINI}master.svg`,      glow: '#9040e0', glowRgba: 'rgba(160,60,240,0.7)',   color: '#c070ff', text: '#3a0080' },
  { name: 'Grandmaster', svg: `${MINI}grandmaster.svg`, glow: '#e03030', glowRgba: 'rgba(220,50,50,0.7)',    color: '#ff7070', text: '#800000' },
  { name: 'Challenger',  svg: `${MINI}challenger.svg`,  glow: '#00d8ff', glowRgba: 'rgba(0,220,255,0.75)',   color: '#80f0ff', text: '#004858' },
]

function getTier(threshold: number) {
  if (threshold <= 50)   return TIERS[0]
  if (threshold <= 200)  return TIERS[1]
  if (threshold <= 350)  return TIERS[2]
  if (threshold <= 600)  return TIERS[3]
  if (threshold <= 700)  return TIERS[4]
  if (threshold <= 1000) return TIERS[5]
  if (threshold <= 2000) return TIERS[6]
  if (threshold <= 2500) return TIERS[7]
  if (threshold <= 3500) return TIERS[8]
  return TIERS[9]
}

export default function BadgeDisplay({ totalPoints }: BadgeDisplayProps) {
  const earnedCount   = MEEMO_BADGES.filter(b => totalPoints >= b.threshold).length
  const highestEarned = [...MEEMO_BADGES].reverse().find(b => totalPoints >= b.threshold)

  return (
    <div className="space-y-4">
      <style>{`
        @keyframes badgeFloat {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-7px); }
        }
        @keyframes glowPulse {
          0%, 100% { opacity: 0.2; transform: scale(0.9); }
          50%       { opacity: 0.6; transform: scale(1.2); }
        }
        @keyframes spinRing {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes shimmerPill {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes flash {
          0%, 100% { opacity: 0; }
          50%       { opacity: 0.25; }
        }
        @keyframes flashFast {
          0%, 85%, 100% { opacity: 0; }
          90%, 95%      { opacity: 0.35; }
        }
        .bdg-float { animation: badgeFloat 4s ease-in-out infinite; }
        .bdg-lift  { transition: transform 0.18s ease; }
        .bdg-lift:hover { transform: translateY(-5px) scale(1.12); }
      `}</style>

      {/* Header */}
      <div className="text-center space-y-1.5">
        <p className="text-xs text-[#7a5c3e]">{earnedCount} / {MEEMO_BADGES.length} unlocked</p>
        {highestEarned && (() => {
          const t = getTier(highestEarned.threshold)
          return (
            <div className="inline-flex items-center gap-2">
              <img src={t.svg} alt={t.name} width={20} height={20} style={{ objectFit: 'contain' }} />
              <span className="text-xs font-black px-3 py-1 rounded-full"
                style={{
                  background: `linear-gradient(90deg, ${t.text}, ${t.color}, ${t.text})`,
                  backgroundSize: '250% auto', animation: 'shimmerPill 3s linear infinite',
                  color: '#fff', boxShadow: `0 0 10px ${t.glowRgba}`,
                }}>
                {t.name} Rank · {highestEarned.emoji} {highestEarned.name}
              </span>
              <img src={t.svg} alt={t.name} width={20} height={20} style={{ objectFit: 'contain' }} />
            </div>
          )
        })()}
      </div>

      {/* Badge row */}
      <div className="flex gap-4 overflow-x-auto pb-4 px-2"
        style={{ scrollbarWidth: 'thin', scrollbarColor: '#c4a882 transparent' }}>
        {MEEMO_BADGES.map((badge) => {
          const earned    = totalPoints >= badge.threshold
          const isCurrent = badge.key === highestEarned?.key
          const tier      = getTier(badge.threshold)

          return (
            <div key={badge.key}
              className={`flex-shrink-0 flex flex-col items-center gap-1.5 ${earned ? 'bdg-lift' : ''} ${isCurrent ? 'bdg-float' : ''}`}
              style={{ width: 72 }}>

              <div className="relative flex items-center justify-center" style={{ width: 72, height: 82 }}>
                {/* Spinning dashed ring — current only */}
                {isCurrent && (
                  <div style={{
                    position: 'absolute', width: 74, height: 74,
                    borderRadius: '50%', top: 4, left: -1,
                    border: `2px dashed ${tier.color}99`,
                    animation: 'spinRing 14s linear infinite',
                  }} />
                )}

                {/* Radial glow blob */}
                {earned && (
                  <div style={{
                    position: 'absolute', width: 62, height: 62,
                    borderRadius: '50%', top: 10, left: 5,
                    background: `radial-gradient(circle, ${tier.glowRgba}, transparent 70%)`,
                    animation: isCurrent ? 'glowPulse 4s ease-in-out infinite' : undefined,
                    opacity: isCurrent ? 1 : 0.35,
                  }} />
                )}

                {/* Badge image */}
                <div style={{ position: 'relative', zIndex: 1, width: 64, height: 72 }}>
                  <img
                    src={tier.svg}
                    alt={tier.name}
                    width={64} height={72}
                    style={{
                      objectFit: 'contain', width: '100%', height: '100%',
                      filter: earned
                        ? `drop-shadow(0 0 ${isCurrent ? 5 : 2}px ${tier.glow}) drop-shadow(0 0 ${isCurrent ? 10 : 4}px ${tier.glow})`
                        : 'grayscale(1) brightness(0.35)',
                      opacity: earned ? 1 : 0.35,
                    }}
                  />

                  {/* Flash overlay */}
                  {earned && (
                    <div style={{
                      position: 'absolute', inset: 0,
                      borderRadius: '50%',
                      background: `radial-gradient(circle, white 10%, ${tier.color}88 50%, transparent 75%)`,
                      animation: isCurrent
                        ? 'flashFast 3.5s ease-in-out infinite'
                        : 'flash 6s ease-in-out infinite',
                      animationDelay: `${Math.random() * 3}s`,
                      mixBlendMode: 'screen',
                      pointerEvents: 'none',
                    }} />
                  )}

                </div>
              </div>

              {/* Labels */}
              <div className="text-center -mt-0.5">
                <div className="text-base" style={{ opacity: earned ? 1 : 0.25 }}>
                  {earned ? badge.emoji : '🔒'}
                </div>
                <div className="text-[10px] font-black" style={{ color: earned ? '#3d2b1a' : '#9a8070' }}>
                  {badge.name}
                </div>
                <div className="text-[9px] font-bold" style={{ color: earned ? tier.color : '#b0a090' }}>
                  {tier.name}
                </div>
                <div className="text-[9px] text-[#8b6543]">{badge.threshold} pts</div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Spotlight card */}
      {highestEarned && (() => {
        const tier = getTier(highestEarned.threshold)
        return (
          <div className="glow-card p-4 flex items-center gap-4"
            style={{
              border: `1.5px solid ${tier.color}66`,
              boxShadow: `0 0 16px ${tier.glowRgba}, 2px 2px 0 rgba(80,50,20,0.15)`,
              background: `linear-gradient(135deg, #faf3e0, ${tier.glow}0d)`,
            }}>
            {/* Large badge */}
            <div className="bdg-float flex-shrink-0 relative" style={{ width: 80, height: 88 }}>
              <div style={{
                position: 'absolute', inset: 0, borderRadius: '50%',
                background: `radial-gradient(circle, ${tier.glowRgba}, transparent 65%)`,
                animation: 'glowPulse 4s ease-in-out infinite',
              }} />
              <img src={tier.svg} alt={tier.name} width={80} height={88}
                style={{
                  objectFit: 'contain', position: 'relative', zIndex: 1,
                  filter: `drop-shadow(0 0 10px ${tier.glow}) drop-shadow(0 0 22px ${tier.glow})`,
                }}
              />
              {/* Flash on spotlight */}
              <div style={{
                position: 'absolute', inset: 0, zIndex: 2,
                background: `radial-gradient(circle, white 5%, ${tier.color}66 45%, transparent 70%)`,
                animation: 'flashFast 3s ease-in-out infinite',
                mixBlendMode: 'screen', pointerEvents: 'none',
              }} />
            </div>

            <div>
              <div className="text-2xl mb-1">{highestEarned.emoji}</div>
              <div className="flex items-center gap-1.5 mb-0.5">
                <img src={tier.svg} alt={tier.name} width={16} height={16} style={{ objectFit: 'contain' }} />
                <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: tier.color }}>{tier.name} Rank</span>
              </div>
              <div className="text-sm font-black text-[#3d2b1a]">{highestEarned.name}</div>
              <div className="text-[11px] text-[#7a5c3e] italic mt-1 leading-snug">{highestEarned.desc}</div>
              <div className="text-[10px] font-bold mt-2 px-2 py-0.5 rounded-full inline-block"
                style={{ background: tier.color + '20', color: tier.color, border: `1px solid ${tier.color}44` }}>
                ✦ {totalPoints} pts earned
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
