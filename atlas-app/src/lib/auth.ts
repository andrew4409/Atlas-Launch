// NextAuth v4 configuration.
//
// How auth works in Atlas:
//  1. User submits email + password
//  2. NextAuth calls the `authorize` function below
//  3. We look up the user in the DB and verify the password hash
//  4. If valid, NextAuth creates a JWT session and sets a cookie
//  5. The JWT contains the user's id, email, and onboarding status
//
// To read the session anywhere:
//   Server component:  const session = await getServerSession(authOptions)
//   Client component:  const { data: session } = useSession()
//   API route:         const session = await getServerSession(req, res, authOptions)

import { type NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from './db'

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const user = await db.user.findUnique({
          where: { email: credentials.email.toLowerCase() },
          select: {
            id: true,
            email: true,
            passwordHash: true,
            firstName: true,
            lastName: true,
            onboardingComplete: true,
            detectedPersonaType: true,
          },
        })

        if (!user) return null

        const passwordValid = await bcrypt.compare(credentials.password, user.passwordHash)
        if (!passwordValid) return null

        return {
          id: user.id,
          email: user.email,
          name: [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email,
          onboardingComplete: user.onboardingComplete,
          personaType: user.detectedPersonaType,
        }
      },
    }),
  ],
  callbacks: {
    // Add custom fields to the JWT token.
    // On first sign-in, `user` is populated. On subsequent requests only `token` is present.
    // We re-read onboardingComplete from the DB on every token refresh so that completing
    // onboarding is reflected in the session without requiring a new sign-in.
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id
        token.onboardingComplete = (user as any).onboardingComplete
        token.personaType = (user as any).personaType
      }
      // Re-sync mutable fields from DB when the session is explicitly refreshed
      // (router.refresh() or fetch('/api/auth/session') triggers this path)
      if (trigger === 'update' || (!user && token.id)) {
        const fresh = await db.user.findUnique({
          where: { id: token.id as string },
          select: { onboardingComplete: true, detectedPersonaType: true },
        })
        if (fresh) {
          token.onboardingComplete = fresh.onboardingComplete
          token.personaType = fresh.detectedPersonaType
        }
      }
      return token
    },
    // Add custom fields to the session object
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.onboardingComplete = token.onboardingComplete as boolean
        session.user.personaType = token.personaType as string | null
      }
      return session
    },
  },
}

// Extend NextAuth types so TypeScript knows about our custom fields
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name?: string | null
      image?: string | null
      onboardingComplete: boolean
      personaType: string | null
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    onboardingComplete: boolean
    personaType: string | null
  }
}
