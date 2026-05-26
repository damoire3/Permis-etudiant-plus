import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Car, Phone, User, ArrowRight, BookOpen, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import apiEtudiant from '../../services/apiEtudiant'
import { useEtudiant } from '../../context/useEtudiant'
import type { InscriptionEtudiant } from '../../types'

const styles = `
  .login-wrap {
    min-height: 100vh;
    background: var(--gray-50);
    display: flex;
    flex-direction: column;
  }
  .login-body {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem 1rem;
  }
  .login-card {
    background: var(--white);
    border-radius: 20px;
    border: 1px solid var(--gray-200);
    padding: 2.5rem 2rem;
    width: 100%;
    max-width: 440px;
    box-shadow: 0 4px 24px rgba(0,0,0,0.06);
  }
  .login-input-wrap {
    position: relative;
    margin-bottom: 1rem;
  }
  .login-input {
    width: 100%;
    padding: 12px 12px 12px 42px;
    border: 1.5px solid var(--gray-200);
    border-radius: 10px;
    font-size: 15px;
    outline: none;
    box-sizing: border-box;
    font-family: var(--font);
    transition: border-color 0.2s;
    background: var(--white);
    color: var(--gray-900);
  }
  .login-input:focus { border-color: var(--green); }
  .login-input-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
  }
  .login-eye {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
    color: var(--gray-400);
  }
  @media (max-width: 480px) {
    .login-card {
      padding: 2rem 1.25rem;
      border-radius: 16px;
    }
  }
`

export default function LoginEtudiant() {
  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [showTel, setShowTel] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useEtudiant()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nom.trim() || !telephone.trim()) return toast.error('Remplis tous les champs')
    setLoading(true)
    try {
      const { data } = await apiEtudiant.post('/login', { nom: nom.trim(), telephone: telephone.trim() })
      login(data.inscription as InscriptionEtudiant, data.token)
      toast.success(`Bienvenue ${data.inscription.nom.split(' ')[0]} !`)
      navigate('/espace-etudiant/profil')
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const e = err as { response: { data: { error: string } } }
        toast.error(e.response.data.error || 'Identifiants incorrects')
      } else {
        toast.error('Erreur de connexion')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>{styles}</style>
      <div className="login-wrap">

        {/* Navbar */}
        <nav style={{ background: 'var(--white)', borderBottom: '1px solid var(--gray-200)', padding: '0 5%', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => navigate('/')}>
            <div style={{ width: 36, height: 36, background: 'var(--green)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Car size={20} color="#fff" />
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: 'var(--green)', lineHeight: 1 }}>Permis Étudiant+</p>
              <p style={{ margin: 0, fontSize: 10, color: 'var(--gray-500)', lineHeight: 1.4 }}>Espace Étudiant</p>
            </div>
          </div>
          <button onClick={() => navigate('/')}
            style={{ background: 'none', border: '1px solid var(--gray-200)', borderRadius: 8, padding: '7px 16px', fontSize: 13, color: 'var(--gray-500)', cursor: 'pointer', fontFamily: 'var(--font)' }}>
            ← Accueil
          </button>
        </nav>

        <div className="login-body">
          <div style={{ width: '100%', maxWidth: 440 }}>
            <div className="login-card">

              {/* Header */}
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{ width: 60, height: 60, background: 'var(--green-pale)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <BookOpen size={28} color="var(--green)" />
                </div>
                <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--gray-900)', marginBottom: 8 }}>Espace Étudiant</h1>
                <p style={{ fontSize: 14, color: 'var(--gray-500)', lineHeight: 1.6 }}>
                  Connecte-toi avec ton nom complet et ton numéro WhatsApp d'inscription
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Nom */}
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--gray-700)', display: 'block', marginBottom: 6 }}>
                    Nom complet *
                  </label>
                  <div className="login-input-wrap">
                    <User size={16} color="var(--gray-400)" className="login-input-icon" />
                    <input
                      className="login-input"
                      type="text"
                      value={nom}
                      onChange={e => setNom(e.target.value)}
                      placeholder="Ex: Koffi Agossou"
                      autoComplete="name"
                    />
                  </div>
                </div>

                {/* Téléphone */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--gray-700)', display: 'block', marginBottom: 6 }}>
                    Numéro WhatsApp *
                  </label>
                  <div className="login-input-wrap" style={{ marginBottom: 0 }}>
                    <Phone size={16} color="var(--gray-400)" className="login-input-icon" />
                    <input
                      className="login-input"
                      type={showTel ? 'text' : 'tel'}
                      value={telephone}
                      onChange={e => setTelephone(e.target.value)}
                      placeholder="+229 01 XX XX XX XX"
                      style={{ paddingRight: 40 }}
                      autoComplete="tel"
                    />
                    <button type="button" className="login-eye" onClick={() => setShowTel(!showTel)}>
                      {showTel ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary"
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '13px' }}>
                  {loading ? 'Connexion...' : <><span>Accéder à mon espace</span><ArrowRight size={18} /></>}
                </button>
              </form>

              <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--gray-400)', marginTop: '1.5rem', lineHeight: 1.6 }}>
                Utilise exactement le nom et numéro fournis lors de ton inscription.
              </p>
            </div>

            {/* Info */}
            <div style={{ background: 'var(--green-pale)', borderRadius: 12, padding: '14px 16px', marginTop: 16, border: '1px solid rgba(46,125,50,0.15)' }}>
              <p style={{ fontSize: 13, color: 'var(--green-dark)', lineHeight: 1.6 }}>
                <strong>Accès aux cours :</strong> disponible uniquement si ton dossier a été mis en formation par un administrateur.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}