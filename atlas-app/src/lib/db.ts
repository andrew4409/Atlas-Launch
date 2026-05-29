// Prisma client singleton using the pg driver adapter.
//
// Prisma 7 requires an explicit driver adapter instead of a bare
// new PrismaClient(). We use @prisma/adapter-pg with a connection pool.
//
// The singleton pattern prevents new pools on every hot-reload in development.
//
// Usage: import { db } from '@/lib/db'
// Then:  const user = await db.user.findUnique({ where: { id } })

import { PrismaClient } from '@/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  const adapter = new PrismaPg(pool)
  return new PrismaClient({ adapter })
}

export const db = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
