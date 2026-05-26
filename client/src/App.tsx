import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { type ReactElement } from 'react'
import { AuthProvider } from './context/AuthProvider'
import { EtudiantProvider } from './context/EtudiantProvider'
import { useAuth } from './context/useAuth'
import { useEtudiant } from './context/useEtudiant'
import Home from './pages/Home'
import Inscription from './pages/Inscription'
import Login from './pages/Login'
import Dashboard from './pages/dashboard/Dashboard'
import Inscrits from './pages/dashboard/Inscrits'
import Affiches from './pages/dashboard/Affiches'
import Admins from './pages/dashboard/Admins'
import Logs from './pages/dashboard/logs'
import LoginEtudiant from './pages/etudiant/LoginEtudiant'
import ProfilEtudiant from './pages/etudiant/ProfilEtudiant'
import CoursEtudiant from './pages/etudiant/CoursEtudiant'
import ChapitreEtudiant from './pages/etudiant/ChapitreEtudiant'
import ParametresEtudiant from './pages/etudiant/ParametresEtudiant'

const PrivateRoute = ({ children, superOnly = false }: { children: ReactElement, superOnly?: boolean }) => {
  const { admin } = useAuth()
  if (!admin) return <Navigate to="/login" />
  if (superOnly && admin.role !== 'super_admin') return <Navigate to="/dashboard" />
  return children
}

const EtudiantRoute = ({ children }: { children: ReactElement }) => {
  const { etudiant } = useEtudiant()
  if (!etudiant) return <Navigate to="/espace-etudiant" />
  return children
}

const AppRoutes = () => (
  <Routes>
    {/* Public */}
    <Route path="/" element={<Home />} />
    <Route path="/inscription" element={<Inscription />} />

    {/* Admin */}
    <Route path="/login" element={<Login />} />
    <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
    <Route path="/dashboard/inscrits" element={<PrivateRoute><Inscrits /></PrivateRoute>} />
    <Route path="/dashboard/affiches" element={<PrivateRoute><Affiches /></PrivateRoute>} />
    <Route path="/dashboard/admins" element={<PrivateRoute superOnly><Admins /></PrivateRoute>} />
    <Route path="/dashboard/logs" element={<PrivateRoute superOnly><Logs /></PrivateRoute>} />

    {/* Espace étudiant */}
    <Route path="/espace-etudiant" element={<LoginEtudiant />} />
    <Route path="/espace-etudiant/profil" element={<EtudiantRoute><ProfilEtudiant /></EtudiantRoute>} />
    <Route path="/espace-etudiant/cours" element={<EtudiantRoute><CoursEtudiant /></EtudiantRoute>} />
    <Route path="/espace-etudiant/cours/:chapitreId" element={<EtudiantRoute><ChapitreEtudiant /></EtudiantRoute>} />
    <Route path="/espace-etudiant/parametres" element={<EtudiantRoute><ParametresEtudiant /></EtudiantRoute>} />

    <Route path="*" element={<Navigate to="/" />} />
  </Routes>
)

export default function App() {
  return (
    <AuthProvider>
      <EtudiantProvider>
        <BrowserRouter>
          <Toaster position="top-right" />
          <AppRoutes />
        </BrowserRouter>
      </EtudiantProvider>
    </AuthProvider>
  )
}