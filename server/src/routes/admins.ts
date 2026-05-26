import { Router, Response } from 'express'
import bcrypt from 'bcryptjs'
import { supabase } from '../lib/supabase'
import { requireAuth, requireSuperAdmin, AuthRequest } from '../middleware/auth'
import { logActivite } from '../middleware/logger'

const router = Router()

router.get('/', requireAuth, requireSuperAdmin, async (_req: AuthRequest, res: Response) => {
  const { data, error } = await supabase
    .from('admins')
    .select('id, nom, email, role, created_at')
    .order('created_at', { ascending: false })

  if (error) return res.status(500).json({ error })
  res.json(data)
})

router.post('/', requireAuth, requireSuperAdmin, async (req: AuthRequest, res: Response) => {
  const { nom, email, password, role } = req.body
  const hashed = await bcrypt.hash(password, 10)

  const { data, error } = await supabase
    .from('admins')
    .insert({ nom, email, password: hashed, role: role || 'admin' })
    .select('id, nom, email, role, created_at')
    .single()

  if (error) return res.status(500).json({ error })

  await logActivite(
    req.admin!,
    'CREATION_ADMIN',
    `Admin: ${email}`,
    `Rôle: ${role || 'admin'}`
  )

  res.status(201).json(data)
})

router.delete('/:id', requireAuth, requireSuperAdmin, async (req: AuthRequest, res: Response) => {
  const { id } = req.params

  if (id === req.admin?.id)
    return res.status(400).json({ error: 'Impossible de supprimer votre propre compte' })

  const { data: adminSupprime } = await supabase
    .from('admins')
    .select('email')
    .eq('id', id)
    .single()

  const { error } = await supabase.from('admins').delete().eq('id', id)
  if (error) return res.status(500).json({ error })

  await logActivite(
    req.admin!,
    'SUPPRESSION_ADMIN',
    `Admin: ${adminSupprime?.email}`,
    `ID supprimé: ${id}`
  )

  res.json({ success: true })
})

export default router