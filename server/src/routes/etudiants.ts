import { Router, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { supabase } from '../lib/supabase'

const router = Router()

// Connexion étudiant via téléphone
router.post('/login', async (req: Request, res: Response) => {
  const { telephone, nom } = req.body

  if (!telephone || !nom)
    return res.status(400).json({ error: 'Nom et téléphone requis' })

  const { data: inscription, error } = await supabase
    .from('inscriptions')
    .select('*, paiements(*), vagues(numero, date_rentree)')
    .eq('telephone', telephone.trim())
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (error || !inscription)
    return res.status(404).json({ error: 'Aucune inscription trouvée avec ce numéro' })

  // Vérification nom (insensible à la casse)
  const nomDB = inscription.nom.toLowerCase().trim()
  const nomSaisi = nom.toLowerCase().trim()
  if (!nomDB.includes(nomSaisi) && !nomSaisi.includes(nomDB.split(' ')[0]))
    return res.status(401).json({ error: 'Nom incorrect. Vérifie ton nom complet.' })

  const token = jwt.sign(
    { id: inscription.id, telephone, role: 'etudiant' },
    process.env.JWT_SECRET!,
    { expiresIn: '7d' }
  )

  res.json({ token, inscription })
})

// Récupérer son profil
router.get('/profil', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'Non autorisé' })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string }
    const { data, error } = await supabase
      .from('inscriptions')
      .select('*, paiements(*), vagues(numero, date_rentree)')
      .eq('id', decoded.id)
      .single()

    if (error || !data) return res.status(404).json({ error: 'Profil introuvable' })
    res.json(data)
  } catch {
    res.status(401).json({ error: 'Token invalide' })
  }
})

// Récupérer les chapitres (seulement si en_formation ou compose)
router.get('/cours', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'Non autorisé' })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string }

    const { data: inscription } = await supabase
      .from('inscriptions')
      .select('statut')
      .eq('id', decoded.id)
      .single()

    if (!inscription || !['en_formation', 'compose', 'admis'].includes(inscription.statut))
      return res.status(403).json({ error: 'Accès aux cours non autorisé' })

    const { data: chapitres, error } = await supabase
      .from('chapitres')
      .select('id, numero, titre')
      .order('numero', { ascending: true })

    if (error) return res.status(500).json({ error })

    const { data: progressions } = await supabase
      .from('progressions')
      .select('*')
      .eq('inscription_id', decoded.id)

    const chapitresAvecProgression = chapitres?.map(c => ({
      ...c,
      progression: progressions?.find(p => p.chapitre_id === c.id) ?? null
    }))

    res.json(chapitresAvecProgression)
  } catch {
    res.status(401).json({ error: 'Token invalide' })
  }
})

// Récupérer un chapitre avec ses questions
router.get('/cours/:chapitreId', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'Non autorisé' })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string }
    const { chapitreId } = req.params

    const { data: inscription } = await supabase
      .from('inscriptions')
      .select('statut')
      .eq('id', decoded.id)
      .single()

    if (!inscription || !['en_formation', 'compose', 'admis'].includes(inscription.statut))
      return res.status(403).json({ error: 'Accès non autorisé' })

    const { data: chapitre, error } = await supabase
      .from('chapitres')
      .select('*')
      .eq('id', chapitreId)
      .single()

    if (error || !chapitre) return res.status(404).json({ error: 'Chapitre introuvable' })

    const { data: questions } = await supabase
      .from('questions')
      .select('id, question, options')
      .eq('chapitre_id', chapitreId)

    res.json({ ...chapitre, questions })
  } catch {
    res.status(401).json({ error: 'Token invalide' })
  }
})

// Soumettre les réponses QCM
router.post('/cours/:chapitreId/soumettre', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'Non autorisé' })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string }
    const { chapitreId } = req.params
    const { reponses } = req.body as { reponses: Record<string, string> }

    const { data: questions } = await supabase
      .from('questions')
      .select('id, reponse_correcte')
      .eq('chapitre_id', chapitreId)

    if (!questions) return res.status(404).json({ error: 'Questions introuvables' })

    let correct = 0
    const corrections: Record<string, { correct: boolean, bonne_reponse: string }> = {}

    questions.forEach(q => {
      const isCorrect = reponses[q.id] === q.reponse_correcte
      if (isCorrect) correct++
      corrections[q.id] = { correct: isCorrect, bonne_reponse: q.reponse_correcte }
    })

    const score = Math.round((correct / questions.length) * 100)
    const termine = score >= 70

    await supabase
      .from('progressions')
      .upsert({
        inscription_id: decoded.id,
        chapitre_id: chapitreId,
        termine,
        score,
        date_completion: termine ? new Date().toISOString() : null
      }, { onConflict: 'inscription_id,chapitre_id' })

    res.json({ score, correct, total: questions.length, termine, corrections })
  } catch {
    res.status(401).json({ error: 'Token invalide' })
  }
})

export default router