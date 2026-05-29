'use client'
// Trip planning form — the entry point for itinerary generation.
// User picks a destination, dates, party details, and goal.
// On submit, calls POST /api/itineraries and redirects to the result.

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Input, ErrorMessage } from '@/components/ui'
import { track } from '@/lib/analytics'
import { cn } from '@/lib/cn'

interface City {
  id: string
  name: string
  country: string
  description: string | null
  bestForTags: string[]
  budgetDailyLow: number | null
  budgetDailyMid: number | null
}

const PARTY_OPTIONS = [
  { value: 'solo', label: 'Solo' },
  { value: 'couple', label: 'Couple' },
  { value: 'small_group_2_3', label: 'Small group (2–3)' },
  { value: 'friend_group_4plus', label: 'Friend group (4+)' },
  { value: 'family_young_kids', label: 'Family — young kids' },
  { value: 'family_older_kids', label: 'Family — older kids' },
]

const GOAL_OPTIONS = [
  { value: 'discover', label: 'Discover everything' },
  { value: 'culture', label: 'Culture & history' },
  { value: 'food', label: 'Food & dining' },
  { value: 'adventure', label: 'Adventure & outdoors' },
  { value: 'rest', label: 'Rest & relaxation' },
  { value: 'romance', label: 'Romance' },
  { value: 'family', label: 'Family-friendly' },
]

export default function PlanPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // City search
  const [search, setSearch] = useState('')
  const [suggestions, setSuggestions] = useState<City[]>([])
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const [showDropdown, setShowDropdown] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  // Form fields
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [partySize, setPartySize] = useState(1)
  const [partyComposition, setPartyComposition] = useState('solo')
  const [primaryGoal, setPrimaryGoal] = useState('discover')
  const [budgetTotal, setBudgetTotal] = useState('')

  // Fetch city suggestions as user types
  useEffect(() => {
    if (!search || selectedCity) return
    const timer = setTimeout(async () => {
      const res = await fetch(`/api/cities?search=${encodeURIComponent(search)}`)
      const data = await res.json()
      setSuggestions(data.cities ?? [])
      setShowDropdown(true)
    }, 250)
    return () => clearTimeout(timer)
  }, [search, selectedCity])

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function pickCity(city: City) {
    setSelectedCity(city)
    setSearch(`${city.name}, ${city.country}`)
    setShowDropdown(false)
    setSuggestions([])
  }

  function clearCity() {
    setSelectedCity(null)
    setSearch('')
    setSuggestions([])
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    // Resolve destination — if the user typed a name but didn't click the dropdown,
    // do a live lookup here so clicking Generate always works.
    let city = selectedCity
    if (!city && search.trim()) {
      const r = await fetch(`/api/cities?search=${encodeURIComponent(search.trim())}`)
      const d = await r.json()
      const cities: City[] = d.cities ?? []
      const lower = search.trim().toLowerCase()
      city = cities.find(c => c.name.toLowerCase() === lower)
        ?? (cities.length === 1 ? cities[0] : null)
      if (city) {
        setSelectedCity(city)
        setSearch(`${city.name}, ${city.country}`)
        setSuggestions([])
      }
    }

    if (!city) { setError('No matching destination found. Try Barcelona, Tokyo, Clearwater, Chiang Mai, or Santorini.'); return }
    if (!startDate) { setError('Please pick a start date.'); return }
    if (!endDate) { setError('Please pick an end date.'); return }
    if (new Date(startDate) >= new Date(endDate)) { setError('End date must be after start date.'); return }
    if (new Date(startDate) < new Date(new Date().toDateString())) { setError('Start date cannot be in the past.'); return }

    setLoading(true)

    const res = await fetch('/api/itineraries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cityId: city.id,
        startDate,
        endDate,
        partySize: Number(partySize),
        partyComposition,
        primaryGoal,
        budgetTotal: budgetTotal ? Number(budgetTotal) : null,
      }),
    })

    if (!res.ok) {
      let errMsg = 'Something went wrong. Please try again.'
      try { const b = await res.json(); errMsg = b.error ?? errMsg } catch {}
      setError(errMsg)
      setLoading(false)
      return
    }

    const data = await res.json()
    if (!data?.itineraryId) {
      setError('Itinerary was generated but could not be opened. Please try again.')
      setLoading(false)
      return
    }
    track('itinerary_generated', {
      destination: city.name,
      country: city.country,
      party_composition: partyComposition,
      primary_goal: primaryGoal,
      has_budget: !!budgetTotal,
    })
    router.push(`/trips/${data.itineraryId}`)
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Plan a trip</h1>
        <p className="text-slate-500 mt-1">Tell Atlas where you're going and it builds your itinerary.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Destination */}
        <div className="space-y-1" ref={searchRef}>
          <label className="text-sm font-medium text-slate-700">Destination</label>
          <div className="relative">
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setSelectedCity(null) }}
              placeholder="Search cities… (Barcelona, Tokyo, Clearwater…)"
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none"
            />
            {selectedCity && (
              <button type="button" onClick={clearCity} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                ✕
              </button>
            )}
            {showDropdown && suggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
                {suggestions.map((city) => (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => pickCity(city)}
                    className="w-full px-4 py-3 text-left hover:bg-slate-50 border-b border-slate-100 last:border-0"
                  >
                    <span className="font-medium text-slate-900">{city.name}</span>
                    <span className="text-slate-400 text-sm ml-2">{city.country}</span>
                    {city.budgetDailyMid && (
                      <span className="float-right text-xs text-slate-400">~${city.budgetDailyMid}/day</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected city preview */}
          {selectedCity && (
            <div className="mt-2 p-3 bg-indigo-50 border border-indigo-100 rounded-lg text-sm text-slate-600">
              {selectedCity.description}
            </div>
          )}
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Start date</label>
            <input
              type="date"
              value={startDate}
              min={today}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">End date</label>
            <input
              type="date"
              value={endDate}
              min={startDate || today}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none"
            />
          </div>
        </div>

        {/* Party */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Party size</label>
            <input
              type="number"
              min={1}
              max={20}
              value={partySize}
              onChange={(e) => setPartySize(Number(e.target.value))}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Traveling as</label>
            <select
              value={partyComposition}
              onChange={(e) => setPartyComposition(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none bg-white"
            >
              {PARTY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Primary goal */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Primary goal</label>
          <div className="grid grid-cols-2 gap-2">
            {GOAL_OPTIONS.map((o) => (
              <button
                key={o.value}
                type="button"
                onClick={() => setPrimaryGoal(o.value)}
                className={cn(
                  'px-3 py-2 rounded-lg text-sm text-left border-2 transition-colors',
                  primaryGoal === o.value
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-800 font-medium'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {/* Budget (optional) */}
        <Input
          label="Total budget (optional)"
          name="budget"
          type="number"
          min={0}
          placeholder="e.g. 2000"
          value={budgetTotal}
          onChange={(e) => setBudgetTotal(e.target.value)}
        />
        <p className="text-xs text-slate-400 -mt-4">
          Leave blank to skip budget constraints. Amount in USD.
        </p>

        {error && <ErrorMessage>{error}</ErrorMessage>}

        <Button type="submit" loading={loading} className="w-full justify-center text-base py-3">
          {loading ? 'Building your itinerary…' : 'Generate itinerary'}
        </Button>

        {loading && (
          <p className="text-center text-sm text-slate-400">
            Atlas is personalizing your trip — this takes about 10 seconds.
          </p>
        )}
      </form>
    </div>
  )
}
