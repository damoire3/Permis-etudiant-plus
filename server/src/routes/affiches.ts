import { Router, Request, Response } from 'express'
import multer from 'multer'
import { supabase } from '../lib/supabase'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()
const upload = multer({ storage: multer.memoryStorage() })

// Lister les affiches (public)
router.get('/', async (_req: Request, res: Response) => {
  const { data, error } = await supabase
    .from('affiches')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return res.status(500).json({ error })
  res.json(data)
})

// Publier une affiche (admin)
router.post('/', requireAuth, upload.single('image'), async (req: AuthRequest, res: Response) => {
  const { titre, description } = req.body
  const file = req.file

  if (!file) return res.status(400).json({ error: 'Image requise' })

  // Upload image dans Supabase Storage
  const fileName = `${Date.now()}-${file.originalname}`
  const { error: uploadError } = await supabase.storage
    .from('affiches')
    .upload(fileName, file.buffer, { contentType: file.mimetype })

  if (uploadError) return res.status(500).json({ error: uploadError })

  const { data: { publicUrl } } = supabase.storage.from('affiches').getPublicUrl(fileName)

  const { data, error } = await supabase
    .from('affiches')
    .insert({ titre, description, image_url: publicUrl, admin_id: req.admin!.id })
    .select()
    .single()

  if (error) return res.status(500).json({ error })
  res.status(201).json(data)
})

// Supprimer une affiche (admin)
router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  const { id } = req.params

  const { data: affiche } = await supabase.from('affiches').select('image_url').eq('id', id).single()

  if (affiche) {
    const fileName = affiche.image_url.split('/').pop()
    await supabase.storage.from('affiches').remove([fileName])
  }

  const { error } = await supabase.from('affiches').delete().eq('id', id)
  if (error) return res.status(500).json({ error })
  res.json({ success: true })
})

export default router