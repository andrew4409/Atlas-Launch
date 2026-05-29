import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { AppNav } from '@/components/AppNav'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <div className="min-h-screen bg-slate-50">
      <AppNav user={session.user} />
      {/*
        Desktop: offset left by sidebar width (ml-64).
        Mobile:  no left offset, but pad top for the fixed header bar (pt-14).
      */}
      <main className="md:ml-64 pt-14 md:pt-0 px-4 py-6 md:px-8 md:py-8">
        {children}
      </main>
    </div>
  )
}
