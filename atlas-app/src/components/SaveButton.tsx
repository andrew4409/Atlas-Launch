'use client'
// Reusable save/bookmark button.
// Works for itemType: 'city' | 'poi' | 'itinerary'
// Optimistically toggles saved state and syncs with POST /api/saved or DELETE /api/saved/:id.

import { useState } from 'react'
import { cn } from '@/lib/cn'

interface Props {
  itemType: 'city' | 'poi' | 'itinerary'
  itemId: string
  initialSaved: boolean
  savedItemId?: string  // existing SavedItem.id — needed for DELETE
  size?: 'sm' | 'md'
  className?: string
}

export function SaveButton({ itemType, itemId, initialSaved, savedItemId: initialSavedItemId, size = 'md', className }: Props) {
  const [saved, setSaved] = useState(initialSaved)
  const [savedItemId, setSavedItemId] = useState(initialSavedItemId)
  const [busy, setBusy] = useState(false)

  async function toggle() {
    if (busy) return
    setBusy(true)

    if (saved && savedItemId) {
      // Remove
      setSaved(false)
      const res = await fetch(`/api/saved/${savedItemId}`, { method: 'DELETE' })
      if (res.ok) {
        setSavedItemId(undefined)
      } else {
        setSaved(true) // revert
      }
    } else {
      // Save
      setSaved(true)
      const res = await fetch('/api/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemType, itemId }),
      })
      if (res.ok) {
        const data = await res.json()
        setSavedItemId(data.savedId)
      } else {
        setSaved(false) // revert
      }
    }

    setBusy(false)
  }

  return (
    <button
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle() }}
      disabled={busy}
      title={saved ? 'Remove from saved' : 'Save'}
      className={cn(
        'flex items-center justify-center rounded-full border transition-all',
        size === 'sm' ? 'w-7 h-7 text-xs' : 'w-9 h-9 text-sm',
        saved
          ? 'border-indigo-300 bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
          : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300 hover:text-slate-600',
        busy && 'opacity-50 cursor-not-allowed',
        className
      )}
      aria-label={saved ? 'Unsave' : 'Save'}
    >
      {saved ? '★' : '☆'}
    </button>
  )
}
