'use client'
// Login page.
// Flow: fill form → NextAuth signIn → redirect to /dashboard (or /onboarding if not yet complete)
//
// useSearchParams() must be inside a component wrapped by <Suspense>.
// LoginForm handles that; the page shell just provides the boundary.

import { Suspense, useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Input, Button, ErrorMessage } from '@/components/ui'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const callbackUrl = searchParams.get('callbackUrl') ?? '/dashboard'

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const form = new FormData(e.currentTarget)

    const result = await signIn('credentials', {
      email: form.get('email') as string,
      password: form.get('password') as string,
      redirect: false,
    })

    if (result?.error) {
      setError('Incorrect email or password.')
      setLoading(false)
      return
    }

    router.push(callbackUrl)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Email" name="email" type="email" autoComplete="email" required />
      <Input label="Password" name="password" type="password" autoComplete="current-password" required />

      {error && <ErrorMessage>{error}</ErrorMessage>}

      <Button type="submit" loading={loading} className="w-full">
        Sign in
      </Button>
    </form>
  )
}

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Welcome back</h2>
        <p className="text-sm text-slate-500 mt-1">Sign in to your Atlas account</p>
      </div>

      <Suspense fallback={<div className="h-40 animate-pulse bg-slate-100 rounded-lg" />}>
        <LoginForm />
      </Suspense>

      <p className="text-center text-sm text-slate-500">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="text-indigo-600 font-medium hover:underline">
          Create one free
        </Link>
      </p>
    </div>
  )
}
