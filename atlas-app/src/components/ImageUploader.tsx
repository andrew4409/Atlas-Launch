'use client'
// Handles direct-to-R2 image upload.
// Gets a presigned URL from /api/upload, then PUTs the file directly to R2.
// The parent component receives the final public URL array.

import { useState, useRef } from 'react'
import { cn } from '@/lib/cn'

interface Props {
  urls: string[]
  onChange: (urls: string[]) => void
  max?: number
  className?: string
}

type UploadState = 'idle' | 'uploading' | 'done' | 'error'

interface UploadItem {
  localUrl: string
  publicUrl?: string
  state: UploadState
  error?: string
}

export function ImageUploader({ urls, onChange, max = 4, className }: Props) {
  const [items, setItems] = useState<UploadItem[]>(
    urls.map(u => ({ localUrl: u, publicUrl: u, state: 'done' as UploadState }))
  )
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFiles(files: FileList) {
    const toUpload = Array.from(files).slice(0, max - items.length)
    if (toUpload.length === 0) return

    const newItems: UploadItem[] = toUpload.map(file => ({
      localUrl: URL.createObjectURL(file),
      state: 'uploading' as UploadState,
    }))

    setItems(prev => [...prev, ...newItems])

    const uploaded: UploadItem[] = await Promise.all(
      toUpload.map(async (file, i) => {
        try {
          // Step 1: get presigned URL
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filename: file.name, contentType: file.type }),
          })
          if (!res.ok) throw new Error('Failed to get upload URL')
          const { uploadUrl, publicUrl } = await res.json()

          // Step 2: PUT directly to R2
          const putRes = await fetch(uploadUrl, {
            method: 'PUT',
            body: file,
            headers: { 'Content-Type': file.type },
          })
          if (!putRes.ok) throw new Error('Upload to storage failed')

          return { ...newItems[i], publicUrl, state: 'done' as UploadState }
        } catch (err: any) {
          return { ...newItems[i], state: 'error' as UploadState, error: err.message }
        }
      })
    )

    setItems(prev => {
      const updated = [...prev]
      const startIdx = updated.length - toUpload.length
      uploaded.forEach((item, i) => { updated[startIdx + i] = item })
      // Notify parent with all successfully uploaded URLs
      const allUrls = updated
        .filter(it => it.state === 'done' && it.publicUrl)
        .map(it => it.publicUrl!)
      onChange(allUrls)
      return updated
    })
  }

  function remove(index: number) {
    setItems(prev => {
      const updated = prev.filter((_, i) => i !== index)
      onChange(updated.filter(it => it.state === 'done' && it.publicUrl).map(it => it.publicUrl!))
      return updated
    })
  }

  if (items.length === 0 && max === 0) return null

  return (
    <div className={cn('space-y-2', className)}>
      {items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {items.map((item, i) => (
            <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-200">
              <img src={item.localUrl} alt="" className="w-full h-full object-cover" />
              {item.state === 'uploading' && (
                <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                  <span className="text-xs text-slate-500">...</span>
                </div>
              )}
              {item.state === 'error' && (
                <div className="absolute inset-0 bg-red-50/90 flex items-center justify-center p-1">
                  <span className="text-xs text-red-600 text-center">Failed</span>
                </div>
              )}
              {item.state === 'done' && (
                <button
                  onClick={() => remove(i)}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-white/90 text-slate-600 text-xs flex items-center justify-center hover:bg-white shadow-sm"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {items.length < max && (
        <>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex items-center gap-2 px-3 py-2 border border-dashed border-slate-300 rounded-lg text-sm text-slate-500 hover:border-indigo-400 hover:text-indigo-600 transition-colors"
          >
            <span>📷</span>
            <span>Add photo{max > 1 ? 's' : ''}</span>
            {max > 1 && <span className="text-xs text-slate-400">({items.length}/{max})</span>}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic"
            multiple={max > 1}
            className="hidden"
            onChange={e => e.target.files && handleFiles(e.target.files)}
          />
        </>
      )}
    </div>
  )
}
