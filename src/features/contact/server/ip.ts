import 'server-only'
import { createHash } from 'node:crypto'
import { getIpHashSalt } from '@/lib/env'

export function getClientIp(request: Request): string {
  const cloudflareIp = request.headers.get('cf-connecting-ip')?.trim()
  if (cloudflareIp) return cloudflareIp

  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }

  return request.headers.get('x-real-ip')?.trim() || 'unknown'
}

export function hashIp(ip: string): string {
  return createHash('sha256').update(`${getIpHashSalt()}:${ip}`).digest('hex')
}
