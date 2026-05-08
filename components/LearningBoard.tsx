'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Trash2, ExternalLink, Plus, X } from 'lucide-react'

interface LearningItem {
  id: string
  title: string
  category: 'course' | 'video' | 'book' | 'topic'
  url: string | null
  notes: string | null
  status: 'want_to_learn' | 'in_progress' | 'done'
  added_by: 'talha' | 'meemo'
  created_at: string
}

const CATEGORIES = [
  { key: 'course', label: 'Course', emoji: '🎓' },
  { key: 'video',  label: 'Video',  emoji: '🎥' },
  { key: 'book',   label: 'Book',   emoji: '📖' },
  { key: 'topic',  label: 'Topic',  emoji: '💡' },
] as const

const STATUSES = [
  { key: 'want_to_learn', label: 'Want to Learn', emoji: '📌', color: 'text-[#8b6543]',  bg: 'bg-[#f0e6c8]' },
  { key: 'in_progress',   label: 'In Progress',   emoji: '🔥', color: 'text-[#5c7a3a]',  bg: 'bg-[#e8f0dc]' },
  { key: 'done',          label: 'Done',           emoji: '✅', color: 'text-[#4a6b8a]',  bg: 'bg-[#dce8f0]' },
] as const

export default function LearningBoard() {
  const [items, setItems] = useState<LearningItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState<'all' | 'want_to_learn' | 'in_progress' | 'done'>('all')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    title: '',
    category: 'topic' as LearningItem['category'],
    url: '',
    notes: '',
    added_by: 'meemo' as 'talha' | 'meemo',
  })

  useEffect(() => { fetchItems() }, [])

  async function fetchItems() {
    setLoading(true)
    const { data } = await supabase
      .from('learning_items')
      .select('*')
      .order('created_at', { ascending: false })
    setItems(data || [])
    setLoading(false)
  }

  async function addItem() {
    if (!form.title.trim()) return
    setSaving(true)
    await supabase.from('learning_items').insert({
      title: form.title.trim(),
      category: form.category,
      url: form.url.trim() || null,
      notes: form.notes.trim() || null,
      status: 'want_to_learn',
      added_by: form.added_by,
    })
    setForm({ title: '', category: 'topic', url: '', notes: '', added_by: 'meemo' })
    setShowForm(false)
    setSaving(false)
    fetchItems()
  }

  async function updateStatus(id: string, status: LearningItem['status']) {
    await supabase.from('learning_items').update({ status }).eq('id', id)
    fetchItems()
  }

  async function deleteItem(id: string) {
    await supabase.from('learning_items').delete().eq('id', id)
    fetchItems()
  }

  const filtered = filter === 'all' ? items : items.filter(i => i.status === filter)

  const counts = {
    want_to_learn: items.filter(i => i.status === 'want_to_learn').length,
    in_progress:   items.filter(i => i.status === 'in_progress').length,
    done:          items.filter(i => i.status === 'done').length,
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-[#4a2810]">📚 Learning Board</h2>
          <p className="text-xs text-[#7a5c3e] mt-0.5">Things we want to learn together</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="glow-btn text-sm px-4 py-2 flex items-center gap-1">
          {showForm ? <><X size={14} /> Cancel</> : <><Plus size={14} /> Add</>}
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="glow-card p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label>Added by</label>
              <select value={form.added_by} onChange={e => setForm({ ...form, added_by: e.target.value as 'talha' | 'meemo' })}>
                <option value="meemo">🌸 Meemo</option>
                <option value="talha">💪 Talha</option>
              </select>
            </div>
            <div>
              <label>Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as LearningItem['category'] })}>
                {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.emoji} {c.label}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label>Title / Topic</label>
            <input
              type="text"
              placeholder="e.g. Learn React, Watch finance series..."
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              autoFocus
            />
          </div>
          <div>
            <label>Link (optional)</label>
            <input
              type="url"
              placeholder="YouTube, Udemy, etc."
              value={form.url}
              onChange={e => setForm({ ...form, url: e.target.value })}
            />
          </div>
          <div>
            <label>Notes (optional)</label>
            <textarea
              rows={2}
              placeholder="Why do we want to learn this?"
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <button onClick={addItem} disabled={saving || !form.title.trim()} className="glow-btn w-full">
            {saving ? 'Saving...' : '+ Add to Board'}
          </button>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2">
        {STATUSES.map(s => (
          <div key={s.key} className={`glow-card p-2 text-center cursor-pointer border-2 transition-all ${filter === s.key ? 'border-[#8b5a2b]' : 'border-transparent'}`}
            onClick={() => setFilter(filter === s.key ? 'all' : s.key)}>
            <div className="text-lg">{s.emoji}</div>
            <div className="text-lg font-black text-[#4a2810]">{counts[s.key]}</div>
            <div className="text-xs text-[#7a5c3e]">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Items */}
      {loading ? (
        <div className="text-center text-[#5c3317] py-8 animate-pulse">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="glow-card p-8 text-center text-[#7a5c3e]">
          {filter === 'all' ? 'Nothing added yet — add your first learning goal! 📚' : 'Nothing here yet'}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(item => {
            const cat = CATEGORIES.find(c => c.key === item.category)
            const status = STATUSES.find(s => s.key === item.status)
            return (
              <div key={item.id} className="glow-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    {/* Title row */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-black text-[#3d2b1a] text-sm">{item.title}</span>
                      {item.url && (
                        <a href={item.url} target="_blank" rel="noopener noreferrer"
                          className="text-[#4a6b8a] hover:underline flex items-center gap-0.5 text-xs">
                          <ExternalLink size={11} /> Open
                        </a>
                      )}
                    </div>

                    {/* Meta row */}
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs text-[#7a5c3e]">{cat?.emoji} {cat?.label}</span>
                      <span className="text-xs text-[#7a5c3e]">•</span>
                      <span className="text-xs text-[#7a5c3e]">{item.added_by === 'meemo' ? '🌸 Meemo' : '💪 Talha'}</span>
                    </div>

                    {item.notes && (
                      <div className="text-xs text-[#8b6543] italic mt-1">{item.notes}</div>
                    )}

                    {/* Status buttons */}
                    <div className="flex gap-1.5 mt-2 flex-wrap">
                      {STATUSES.map(s => (
                        <button
                          key={s.key}
                          onClick={() => updateStatus(item.id, s.key)}
                          className={`text-xs font-bold px-2 py-0.5 rounded-full transition-all ${item.status === s.key ? `${s.bg} ${s.color} border border-current` : 'text-[#8b6543] bg-[#f0e6c8]'}`}
                        >
                          {s.emoji} {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button onClick={() => deleteItem(item.id)} className="text-[#8b6543] hover:text-[#5c3317] p-1 flex-shrink-0">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
