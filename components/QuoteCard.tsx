'use client'

import { QUOTES } from '@/lib/quotes'

export default function QuoteCard() {
  const todayIndex = Math.floor(Date.now() / 86400000) % QUOTES.length
  const quote = QUOTES[todayIndex]

  return (
    <div className="glow-card p-5">
      <div
        className="text-xs font-bold uppercase tracking-widest mb-3"
        style={{ color: '#8b5a2b', fontVariant: 'small-caps', letterSpacing: '0.12em' }}
      >
        Today&apos;s Wisdom
      </div>
      <div className="relative">
        <span
          className="absolute -top-2 -left-1 text-5xl leading-none select-none"
          style={{ color: 'rgba(139,90,43,0.25)', fontFamily: 'Georgia, serif' }}
          aria-hidden
        >
          &ldquo;
        </span>
        <p
          className="px-5 text-sm leading-relaxed italic"
          style={{ color: '#3d2b1a', fontFamily: 'Georgia, serif' }}
        >
          {quote}
        </p>
        <span
          className="absolute -bottom-4 -right-1 text-5xl leading-none select-none"
          style={{ color: 'rgba(139,90,43,0.25)', fontFamily: 'Georgia, serif' }}
          aria-hidden
        >
          &rdquo;
        </span>
      </div>
    </div>
  )
}
