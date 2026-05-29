// POST /api/auth/register
// Creates a new user account. Called by the register page before auto sign-in.
//
// Returns 201 on success, 409 if email/username taken, 422 for validation errors.

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { firstName, lastName, email, username, password } = body

  // Basic validation
  if (!email || !username || !password) {
    return NextResponse.json({ error: 'Email, username, and password are required.' }, { status: 422 })
  }
  if (password.length < 8) {
    return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 422 })
  }
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
    return NextResponse.json({ error: 'Username must be 3–30 characters: letters, numbers, underscores only.' }, { status: 422 })
  }

  // Check uniqueness
  const existing = await db.user.findFirst({
    where: {
      OR: [
        { email: email.toLowerCase() },
        { username: username.toLowerCase() },
      ],
    },
    select: { email: true, username: true },
  })

  if (existing) {
    const field = existing.email === email.toLowerCase() ? 'email' : 'username'
    return NextResponse.json({ error: `That ${field} is already taken.` }, { status: 409 })
  }

  // Hash password — bcrypt with cost factor 12 (secure but not slow)
  const passwordHash = await bcrypt.hash(password, 12)

  const user = await db.user.create({
    data: {
      email: email.toLowerCase(),
      username: username.toLowerCase(),
      passwordHash,
      firstName: firstName || null,
      lastName: lastName || null,
    },
    select: { id: true, email: true, username: true },
  })

  return NextResponse.json({ userId: user.id }, { status: 201 })
}
