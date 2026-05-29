'use client'
// Register page.
// Flow: fill form → POST /api/auth/register → auto sign-in → redirect to /onboarding

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Input, Button, ErrorMessage } from '@/components/ui'

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const form = new FormData(e.currentTarget)
    const data = {
      firstName: form.get('firstName') as string,
      lastName: form.get('lastName') as string,
      email: form.get('email') as string,
      username: form.get('username') as string,
      password: form.get('password') as string,
    }

    // 1. Create the account
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!res.ok) {
      const body = await res.json()
      setError(body.error ?? 'Something went wrong. Please try again.')
      setLoading(false)
      return
    }

    // 2. Auto sign-in after successful registration
    const signInResult = await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false,
    })

    if (signInResult?.error) {
      setError('Account created but sign-in failed. Please log in manually.')
      router.push('/login')
      return
    }

    // 3. New users always go to onboarding first
    router.push('/onboarding')
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Create your account</h2>
        <p className="text-sm text-slate-500 mt-1">Free forever. No credit card needed.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input label="First name" name="firstName" autoComplete="given-name" required />
          <Input label="Last name" name="lastName" autoComplete="family-name" required />
        </div>
        <Input label="Email" name="email" type="email" autoComplete="email" required />
        <Input
          label="Username"
          name="username"
          autoComplete="username"
          required
          pattern="[a-zA-Z0-9_]{3,30}"
          title="3–30 characters: letters, numbers, underscores"
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
        />

        {error && <ErrorMessage>{error}</ErrorMessage>}

        <Button type="submit" loading={loading} className="w-full">
          Create account
        </Button>
      </form>

      <p className="text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link href="/login" className="text-indigo-600 font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
