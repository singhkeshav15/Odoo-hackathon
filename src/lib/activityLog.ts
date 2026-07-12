import { supabase } from '@/lib/supabase'

/**
 * Logs an action to the activity_logs table.
 * Call this after any key mutation (allocate, transfer, book, maintenance, etc.)
 * Silently fails — never block the main action on a log write.
 */
export async function logActivity(params: {
  actorEmployeeId: string | null
  action: string
  entityType: string
  entityId?: string | null
  details?: Record<string, unknown>
}) {
  try {
    await (supabase.from('activity_logs') as any).insert([{
      actor_employee_id: params.actorEmployeeId,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      details: params.details ?? {},
    }])
  } catch {
    // Intentionally silent — logging must never break the app
  }
}
