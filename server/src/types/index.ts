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
  password: string
  role: Role
  created_at: string
}

export interface Vague {
  id: string
  numero: number
  date_rentree: string
  date_cloture: string
  actif: boolean
  created_at: string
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
}

export interface Paiement {
  id: string
  inscription_id: string
  tranche: 1 | 2 | 3
  statut: StatutPaiement
  date_paiement: string | null
}

export interface Affiche {
  id: string
  titre: string
  description: string
  image_url: string
  admin_id: string
  created_at: string
}

export interface JwtPayload {
  id: string
  email: string
  role: Role
}