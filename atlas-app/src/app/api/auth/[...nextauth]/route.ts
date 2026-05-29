// NextAuth handler — catches all /api/auth/* requests.
// (login, logout, session, callback, etc.)
import NextAuth from 'next-auth'
import { authOptions } from '@/lib/auth'

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
