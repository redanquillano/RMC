import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { getSupabaseAdminEnv } from '@/lib/env'

let adminClient: SupabaseClient | null = null

/**
 * Service-role Supabase client. Server-only; never import from a client component.
 * RLS is enabled on the contact tables with no public policies, so this client is
 * the only path that can read or write submissions.
 */
export function createAdminClient(): SupabaseClient {
  if (adminClient) return adminClient
  const { url, serviceRoleKey } = getSupabaseAdminEnv()
  adminClient = createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
    global: { headers: { 'X-Client-Info': 'rmc-contact-server' } },
  })
  return adminClient
}
