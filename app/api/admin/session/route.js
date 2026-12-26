import { NextResponse } from 'next/server'
import { isAdminRequest } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'

export async function GET(request) {
  return NextResponse.json(
    { authed: isAdminRequest(request) },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
