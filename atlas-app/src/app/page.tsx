// Landing page — public entry point.
// Logged-in users are redirected to /dashboard by the link below.
// New users are sent to /register.
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white px-6">
      <main className="max-w-2xl w-full text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight">Atlas</h1>
          <p className="text-xl text-slate-300">
            AI-powered travel itineraries personalized to you.
            <br />
            Connect with travelers who share your style.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-semibold transition-colors"
          >
            Get started — it&apos;s free
          </Link>
          <Link
            href="/login"
            className="px-8 py-3 border border-slate-500 hover:border-slate-300 rounded-lg font-semibold transition-colors"
          >
            Sign in
          </Link>
        </div>

        <p className="text-sm text-slate-500">
          Built for families, solo explorers, couples, and everyone in between.
        </p>
      </main>
    </div>
  );
}
