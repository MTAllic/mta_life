'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [passphrase, setPassphrase] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase }),
    })

    const data = await res.json()
    if (res.ok) {
      router.push('/')
      router.refresh()
    } else {
      setError(data.error || 'Wrong passphrase')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black bg-gradient-to-r from-amber-600 via-yellow-700 to-amber-500 bg-clip-text text-transparent">
            🌿 Glowboard
          </h1>
          <p className="text-[#4a2810] text-sm mt-2">Talha & Meemo — our wellness journey</p>
        </div>

        {/* Card */}
        <div className="glow-card p-8 space-y-5">
          <div className="text-center">
            <div className="text-2xl mb-1">🔒</div>
            <h2 className="font-black text-[#4a2810] text-lg">Welcome back</h2>
            <p className="text-[#5c3317] text-xs mt-1">Enter your passphrase to continue</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label>Passphrase</label>
              <input
                type="password"
                placeholder="Enter passphrase..."
                value={passphrase}
                onChange={e => setPassphrase(e.target.value)}
                autoFocus
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="text-xs text-red-500 bg-red-50 border border-red-200 rounded-xl px-3 py-2 text-center font-semibold">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !passphrase}
              className="glow-btn w-full text-center py-3"
            >
              {loading ? 'Checking...' : 'Enter Glowboard ✨'}
            </button>
          </form>
        </div>

        <p className="text-center text-[#4a2810] text-xs mt-6">
          Session lasts 30 days 🌿
        </p>
      </div>
    </div>
  )
}
