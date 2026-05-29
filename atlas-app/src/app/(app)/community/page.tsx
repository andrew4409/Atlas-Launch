'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, Badge, Button, ErrorMessage } from '@/components/ui'
import { ImageUploader } from '@/components/ImageUploader'
import { track } from '@/lib/analytics'
import { cn } from '@/lib/cn'

const POST_TYPES = [
  { value: '', label: 'All' },
  { value: 'tip', label: 'Tips' },
  { value: 'warning', label: 'Warnings' },
  { value: 'hidden_gem', label: 'Hidden gems' },
  { value: 'scam_alert', label: 'Scam alerts' },
]

const POST_TYPE_VARIANTS: Record<string, 'default' | 'success' | 'warning' | 'info' | 'brand'> = {
  tip: 'success',
  warning: 'warning',
  hidden_gem: 'brand',
  scam_alert: 'warning',
  review: 'info',
  general: 'default',
  photo: 'default',
}

interface Post {
  id: string
  postType: string
  content: string
  tags: string[]
  mediaUrls: string[]
  isAnonymous: boolean
  upvotes: number
  helpfulMarks: number
  createdAt: string
  cityId: string | null
  user: { id: string; username: string; firstName: string | null; communityKarmaScore: number; detectedPersonaType: string | null }
}

interface City { id: string; name: string; country: string }

export default function CommunityPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [cities, setCities] = useState<City[]>([])
  const [selectedCity, setSelectedCity] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [loading, setLoading] = useState(true)
  // Track which posts the current session has upvoted (resets on reload — Phase 1)
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set())

  // New post form
  const [showForm, setShowForm] = useState(false)
  const [formCityId, setFormCityId] = useState('')
  const [formType, setFormType] = useState('tip')
  const [formContent, setFormContent] = useState('')
  const [formAnon, setFormAnon] = useState(false)
  const [formMediaUrls, setFormMediaUrls] = useState<string[]>([])
  const [uploadsEnabled, setUploadsEnabled] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    fetch('/api/cities').then(r => r.json()).then(d => setCities(d.cities ?? []))
    fetch('/api/upload').then(r => r.json()).then(d => setUploadsEnabled(d.enabled ?? false)).catch(() => {})
  }, [])

  const loadPosts = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (selectedCity) params.set('cityId', selectedCity)
    const res = await fetch(`/api/community/posts?${params}`)
    const data = await res.json()
    const all: Post[] = data.posts ?? []
    setPosts(selectedType ? all.filter(p => p.postType === selectedType) : all)
    setLoading(false)
  }, [selectedCity, selectedType])

  useEffect(() => { loadPosts() }, [loadPosts])

  async function toggleUpvote(postId: string) {
    const isUpvoted = upvotedIds.has(postId)
    if (!isUpvoted) track('upvote_cast')
    // Optimistic update
    setPosts(prev => prev.map(p =>
      p.id === postId ? { ...p, upvotes: isUpvoted ? p.upvotes - 1 : p.upvotes + 1 } : p
    ))
    setUpvotedIds(prev => {
      const next = new Set(prev)
      isUpvoted ? next.delete(postId) : next.add(postId)
      return next
    })
    // Sync with server
    const res = await fetch(`/api/community/posts/${postId}/upvote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ remove: isUpvoted }),
    })
    if (!res.ok) {
      // Revert on failure
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...p, upvotes: isUpvoted ? p.upvotes + 1 : p.upvotes - 1 } : p
      ))
      setUpvotedIds(prev => {
        const next = new Set(prev)
        isUpvoted ? next.add(postId) : next.delete(postId)
        return next
      })
    }
  }

  async function submitPost() {
    if (!formContent.trim()) { setFormError('Post content is required.'); return }
    if (!formCityId) { setFormError('Select a city for this post.'); return }
    setFormError('')
    setSubmitting(true)
    const res = await fetch('/api/community/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cityId: formCityId,
        postType: formType,
        content: formContent,
        isAnonymous: formAnon,
        mediaUrls: formMediaUrls,
      }),
    })
    if (res.ok) {
      track('community_post_created', { post_type: formType, has_photos: formMediaUrls.length > 0 })
      setFormContent('')
      setFormMediaUrls([])
      setShowForm(false)
      loadPosts()
    } else {
      const d = await res.json()
      setFormError(d.error ?? 'Failed to post.')
    }
    setSubmitting(false)
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Community</h1>
          <p className="text-slate-500 mt-1">Tips, warnings, and hidden gems from fellow travelers.</p>
        </div>
        <Button onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Cancel' : '+ Share a tip'}
        </Button>
      </div>

      {/* New post form */}
      {showForm && (
        <Card className="space-y-4">
          <h3 className="font-semibold text-slate-800">Share something useful</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">City</label>
              <select
                value={formCityId}
                onChange={e => setFormCityId(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none bg-white"
              >
                <option value="">Select a city…</option>
                {cities.map(c => (
                  <option key={c.id} value={c.id}>{c.name}, {c.country}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Type</label>
              <select
                value={formType}
                onChange={e => setFormType(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none bg-white"
              >
                <option value="tip">Tip</option>
                <option value="warning">Warning</option>
                <option value="hidden_gem">Hidden gem</option>
                <option value="scam_alert">Scam alert</option>
                <option value="general">General</option>
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Your post</label>
            <textarea
              value={formContent}
              onChange={e => setFormContent(e.target.value)}
              placeholder="Share what you know…"
              rows={4}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none resize-none"
            />
          </div>
          {uploadsEnabled && (
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Photos (optional)</label>
              <ImageUploader urls={formMediaUrls} onChange={setFormMediaUrls} max={4} />
            </div>
          )}
          <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
            <input type="checkbox" checked={formAnon} onChange={e => setFormAnon(e.target.checked)} />
            Post anonymously
          </label>
          {formError && <ErrorMessage>{formError}</ErrorMessage>}
          <Button loading={submitting} onClick={submitPost}>Post</Button>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <select
          value={selectedCity}
          onChange={e => setSelectedCity(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none bg-white"
        >
          <option value="">All cities</option>
          {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <div className="flex gap-1">
          {POST_TYPES.map(t => (
            <button
              key={t.value}
              onClick={() => setSelectedType(t.value)}
              className={cn(
                'px-3 py-2 rounded-lg text-xs font-medium border transition-colors',
                selectedType === t.value
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 text-slate-500 hover:border-slate-300'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Posts list */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 space-y-2 animate-pulse">
              <div className="h-4 w-24 bg-slate-100 rounded" />
              <div className="h-3 w-full bg-slate-100 rounded" />
              <div className="h-3 w-3/4 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <p className="text-lg font-medium text-slate-600 mb-1">No posts yet</p>
          <p className="text-sm">Be the first to share something about this destination.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map(post => (
            <Card key={post.id} className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant={POST_TYPE_VARIANTS[post.postType] ?? 'default'}>
                    {post.postType.replace(/_/g, ' ')}
                  </Badge>
                  <span className="text-xs text-slate-400">
                    {post.isAnonymous ? 'Anonymous' : (post.user.firstName ?? post.user.username)}
                    {post.user.detectedPersonaType && !post.isAnonymous && (
                      <> · <span className="text-indigo-400">{post.user.detectedPersonaType}</span></>
                    )}
                  </span>
                </div>
                <span className="text-xs text-slate-400 shrink-0">
                  {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>
              <p className="text-sm text-slate-700">{post.content}</p>
              {post.mediaUrls?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {post.mediaUrls.map((url, i) => (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                      <img
                        src={url}
                        alt=""
                        className="w-20 h-20 object-cover rounded-lg border border-slate-200 hover:opacity-90 transition-opacity"
                      />
                    </a>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={() => toggleUpvote(post.id)}
                  className={cn(
                    'flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border transition-colors',
                    upvotedIds.has(post.id)
                      ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700'
                  )}
                >
                  <span>{upvotedIds.has(post.id) ? '▲' : '△'}</span>
                  <span>Helpful{post.upvotes > 0 ? ` · ${post.upvotes}` : ''}</span>
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
