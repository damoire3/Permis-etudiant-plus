import { supabase } from '../lib/supabase'
import type { JwtPayload } from '../types'

export const logActivite = async (
  admin: JwtPayload,
  action: string,
  cible?: string,
  details?: string
) => {
  try {
    await supabase.from('logs_activite').insert({
      admin_id: admin.id,
      admin_nom: admin.email,
      action,
      cible,
      details
    })
  } catch (err) {
    console.error('Erreur log:', err)
  }
}