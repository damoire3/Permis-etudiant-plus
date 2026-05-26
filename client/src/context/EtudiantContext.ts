import { createContext } from 'react'
import type { InscriptionEtudiant } from '../types'

export interface EtudiantContextType {
  etudiant: InscriptionEtudiant | null
  token: string | null
  login: (etudiant: InscriptionEtudiant, token: string) => void
  logout: () => void
}

export const EtudiantContext = createContext<EtudiantContextType | null>(null)