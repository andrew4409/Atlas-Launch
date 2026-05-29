// POST /api/upload
// Returns a presigned R2 PUT URL so the browser uploads directly to the bucket.
// The server never handles the file bytes — only issues the signed URL.
//
// Request body: { filename: string, contentType: string }
// Response: { uploadUrl, publicUrl, key } | { error: "R2 not configured" }
//
// Flow:
//  1. Browser calls POST /api/upload → gets { uploadUrl, publicUrl }
//  2. Browser does: fetch(uploadUrl, { method: 'PUT', body: file })
//  3. Browser stores publicUrl and attaches it to the community post

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createPresignedUpload, isR2Configured } from '@/lib/r2'
import { randomUUID } from 'crypto'
import path from 'path'

const ALLOWED_TYPES = new Set([
  'image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic',
])
const MAX_FILENAME_LENGTH = 200

export async function GET() {
  // Health check: tells the client whether uploads are enabled
  return NextResponse.json({ enabled: isR2Configured() })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!isR2Configured()) {
    return NextResponse.json({ error: 'Photo uploads are not configured on this server.' }, { status: 503 })
  }

  const body = await req.json().catch(() => null)
  if (!body?.filename || !body?.contentType) {
    return NextResponse.json({ error: 'filename and contentType are required.' }, { status: 422 })
  }

  if (!ALLOWED_TYPES.has(body.contentType)) {
    return NextResponse.json({ error: 'Only JPEG, PNG, WebP, and HEIC images are allowed.' }, { status: 422 })
  }

  const ext = path.extname(body.filename).toLowerCase() || '.jpg'
  const key = `community/${session.user.id}/${randomUUID()}${ext}`

  const presigned = await createPresignedUpload(key, body.contentType)

  return NextResponse.json(presigned)
}
