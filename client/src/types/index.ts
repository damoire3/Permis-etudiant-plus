export type Role = 'admin' | 'super_admin'
export type Creneau = 'matin' | 'apres-midi' | 'soir' | 'week-end' | 'en-ligne'
export type Categorie = 'B' | 'B_fongbe' | 'A1' | 'A2' | 'A3' | 'C' | 'Cr' | 'Dr'
export type StatutPaiement = 'en_attente' | 'paye'
export type StatutDossier = 'en_attente' | 'accepte' | 'refuse' | 'en_formation' | 'compose'
export type ResultatExamen = 'non_compose' | 'admis' | 'echoue'


export interface Admin {
  id: string
  nom: string
  email: string
  role: Role
  created_at: string
}

export interface Vague {
  id: string
  numero: number
  date_rentree: string
  date_cloture: string
  actif: boolean
}

export interface Paiement {
  id: string
  inscription_id: string
  tranche: 1 | 2 | 3
  statut: StatutPaiement
  date_paiement: string | null
}

export interface Inscription {
  id: string
  nom: string
  telephone: string
  ville: string
  categorie: Categorie
  creneau: Creneau
  vague_id: string
  statut: StatutDossier
  resultat_examen: ResultatExamen
  admin_assigne_id: string | null
  a_compose: boolean
  notes: string | null
  created_at: string
  paiements: Paiement[]
}

export interface Affiche {
  id: string
  titre: string
  description: string
  image_url: string
  admin_id: string
  created_at: string
}

export interface InscriptionEtudiant {
  id: string
  nom: string
  telephone: string
  ville: string
  categorie: Categorie
  creneau: Creneau
  vague_id: string
  statut: StatutDossier
  resultat_examen: ResultatExamen
  a_compose: boolean
  notes: string | null
  created_at: string
  paiements: Paiement[]
  vagues: { numero: number, date_rentree: string } | null
}

export interface Chapitre {
  id: string
  numero: number
  titre: string
  progression: Progression | null
}

export interface ChapitreDetail {
  id: string
  numero: number
  titre: string
  contenu: string
  questions: Question[]
}

export interface Question {
  id: string
  question: string
  options: string[]
}

export interface Progression {
  id: string
  inscription_id: string
  chapitre_id: string
  termine: boolean
  score: number | null
  date_completion: string | null
}

export interface ResultatQCM {
  score: number
  correct: number
  total: number
  termine: boolean
  corrections: Record<string, { correct: boolean, bonne_reponse: string }>
}