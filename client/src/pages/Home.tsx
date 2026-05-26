import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Car, Bike, Truck, MapPin, Clock, ChevronRight,
  Menu, X, Phone, Mail, ArrowRight, BookOpen, MessageCircle
} from 'lucide-react'
import api from '../services/api'
import type { Affiche, Vague } from '../types'
import heroImage from '../assets/images/hero.jpg'
import aboutImage from '../assets/images/about.jpg'

const COLORS = {
  green: '#2E7D32',
  greenPale: '#E8F5E9',
  greenDark: '#1B5E20',
  yellow: '#F9A825',
  yellowLight: '#FFF8E1',
  white: '#FFFFFF',
  dark: '#1A1A1A',
  gray: '#64748b',
  grayLight: '#F8FAFC',
  border: '#E2E8F0',
}

const globalStyle = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { overflow-x: hidden; font-family: Inter, system-ui, sans-serif; }

  .nav-links { display: flex !important; align-items: center; gap: 20px; }
  .nav-burger { display: none !important; }

  @media (max-width: 900px) {
    .nav-links { display: none !important; }
    .nav-burger { display: flex !important; }
  }

  @media (max-width: 768px) {
    .about-grid { grid-template-columns: 1fr !important; gap: 32px !important; }
    .about-img { display: none !important; }
    .hero-btns { flex-direction: column !important; }
    .hero-btns > * { width: 100% !important; justify-content: center !important; text-align: center !important; }
    .stats-bar > div { border-right: none !important; border-bottom: 1px solid rgba(255,255,255,0.15) !important; }
    .stats-bar > div:last-child { border-bottom: none !important; }
    .footer-grid { grid-template-columns: 1fr !important; gap: 32px !important; }
    .footer-bottom { flex-direction: column !important; align-items: center !important; text-align: center !important; }
    .cta-btn { width: 100% !important; }
    .stats-bar { flex-direction: column !important; }
  }

  @media (max-width: 480px) {
    .section-tag { font-size: 11px !important; }
    .tarif-grid { grid-template-columns: 1fr 1fr !important; }
    .villes-grid { gap: 8px !important; }
    .carousel-card { width: 260px !important; }
    .etapes-grid { grid-template-columns: 1fr !important; }
  }

  .nav-link {
    font-size: 14px;
    color: inherit;
    text-decoration: none;
    font-weight: 500;
    white-space: nowrap;
    transition: opacity 0.2s;
  }
  .nav-link:hover { opacity: 0.7; }

  .footer-link {
    display: block;
    color: rgba(255,255,255,0.45);
    font-size: 13px;
    text-decoration: none;
    margin-bottom: 9px;
    transition: color 0.2s;
  }
  .footer-link:hover { color: rgba(255,255,255,0.8); }

  .ville-pill {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #fff;
    border: 1.5px solid #E2E8F0;
    border-radius: 100px;
    padding: 10px 20px;
    transition: all 0.2s;
    cursor: default;
  }
  .ville-pill:hover {
    border-color: #2E7D32;
    background: #E8F5E9;
  }

  .tarif-card {
    background: #fff;
    border-radius: 18px;
    padding: 28px 22px;
    border: 2px solid transparent;
    box-shadow: 0 2px 12px rgba(0,0,0,0.05);
    transition: all 0.2s;
  }
  .tarif-card:hover {
    border-color: #2E7D32;
    transform: translateY(-3px);
  }

  .carousel-item {
    flex-shrink: 0;
    width: 300px;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid #E2E8F0;
    background: #fff;
    box-shadow: 0 4px 14px rgba(0,0,0,0.06);
    scroll-snap-align: start;
    transition: transform 0.2s;
  }
  .carousel-item:hover { transform: translateY(-3px); }
`

export default function Home() {
  const [affiches, setAffiches] = useState<Affiche[]>([])
  const [vagueActive, setVagueActive] = useState<Vague | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const carouselRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/affiches').then(r => setAffiches(r.data)).catch(() => {})
    api.get('/vagues/active').then(r => setVagueActive(r.data)).catch(() => {})
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (affiches.length === 0) return
    const interval = setInterval(() => {
      if (!carouselRef.current) return
      const el = carouselRef.current
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
        el.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        el.scrollBy({ left: 300, behavior: 'smooth' })
      }
    }, 3000)
    return () => clearInterval(interval)
  }, [affiches])

  const categories = [
    { icon: <Car size={24} color={COLORS.green} />, label: 'Permis B', sub: 'En français', price: '66 000' },
    { icon: <Car size={24} color={COLORS.green} />, label: 'Permis B', sub: 'En Fongbé', price: '76 000' },
    { icon: <Bike size={24} color={COLORS.green} />, label: 'Moto A1/A2/A3', sub: 'Toutes catégories', price: '50 000' },
    { icon: <Truck size={24} color={COLORS.green} />, label: 'C / Cr / Dr', sub: 'Poids lourds', price: '96 000' },
  ]

  const etapes = [
    { num: '01', titre: "S'inscrire", desc: "Remplis le formulaire en ligne et confirme ta place en payant la 1ʳᵉ tranche." },
    { num: '02', titre: "Se former", desc: "Cours théoriques et pratiques selon ton créneau : matin, soir, week-end ou en ligne." },
    { num: '03', titre: "Réussir", desc: "Présente-toi à l'examen officiel après finalisation du paiement." },
  ]

  const villes = ['Cotonou', 'Abomey-Calavi', 'Porto-Novo', 'Parakou', 'Ouidah', 'Pahou', 'Bohicon', 'Tori-Bossito']

  const stats = [
    { val: '2 000+', label: 'Étudiants formés' },
    { val: '25', label: 'Vagues organisées' },
    { val: '8', label: 'Villes couvertes' },
    { val: '95%', label: 'Satisfaction' },
  ]

  const navColor = scrolled ? COLORS.gray : 'rgba(255,255,255,0.85)'

  return (
    <>
      <style>{globalStyle}</style>
      <div style={{ color: COLORS.dark, background: COLORS.white, overflowX: 'hidden' }}>

        {/* ── NAVBAR ── */}
        <nav style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
          background: scrolled ? 'rgba(255,255,255,0.97)' : 'transparent',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          borderBottom: scrolled ? `1px solid ${COLORS.border}` : 'none',
          padding: '0 5%', transition: 'all 0.3s'
        }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 68, gap: 16 }}>

            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, cursor: 'pointer' }} onClick={() => navigate('/')}>
              <div style={{ width: 40, height: 40, background: COLORS.green, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Car size={22} color="#fff" />
              </div>
              <div>
                <p style={{ fontWeight: 800, fontSize: 15, color: scrolled ? COLORS.green : '#fff', lineHeight: 1, whiteSpace: 'nowrap' }}>Permis Étudiant+</p>
                <p style={{ fontSize: 10, color: scrolled ? COLORS.gray : 'rgba(255,255,255,0.6)', lineHeight: 1.4, whiteSpace: 'nowrap' }}>ONG La Voix des Étudiants</p>
              </div>
            </div>

            {/* Desktop links */}
            <div className="nav-links" style={{ color: navColor }}>
              {[['#comment-ca-marche', 'Comment ça marche'], ['#tarifs', 'Tarifs'], ['#villes', 'Villes'], ['#a-propos', 'À propos'], ['#actualites', 'Actualités']].map(([href, label]) => (
                <a key={href} href={href} className="nav-link" style={{ color: navColor }}>{label}</a>
              ))}
              {/* Boutons côte à côte */}
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button onClick={() => navigate('/espace-etudiant')}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, background: scrolled ? COLORS.greenPale : 'rgba(255,255,255,0.15)', color: scrolled ? COLORS.green : '#fff', border: scrolled ? `1px solid ${COLORS.green}` : '1.5px solid rgba(255,255,255,0.4)', borderRadius: 8, padding: '9px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit' }}>
                  <BookOpen size={15} /> Mon espace
                </button>
                <button onClick={() => navigate('/inscription')}
                  style={{ background: COLORS.green, color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit' }}>
                  S'inscrire
                </button>
              </div>
            </div>

            {/* Mobile burger */}
            <button className="nav-burger" onClick={() => setMenuOpen(!menuOpen)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, flexShrink: 0 }}>
              {menuOpen ? <X size={24} color={scrolled ? COLORS.dark : '#fff'} /> : <Menu size={24} color={scrolled ? COLORS.dark : '#fff'} />}
            </button>
          </div>

          {/* Mobile menu */}
          {menuOpen && (
            <div style={{ background: '#fff', borderTop: `1px solid ${COLORS.border}`, padding: '16px 5%' }}>
              {[['#comment-ca-marche', 'Comment ça marche'], ['#tarifs', 'Tarifs'], ['#villes', 'Villes'], ['#a-propos', 'À propos'], ['#actualites', 'Actualités']].map(([href, label]) => (
                <a key={href} href={href} onClick={() => setMenuOpen(false)}
                  style={{ display: 'block', padding: '13px 0', fontSize: 15, color: COLORS.gray, textDecoration: 'none', borderBottom: `1px solid ${COLORS.grayLight}` }}>
                  {label}
                </a>
              ))}
              <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                <button onClick={() => { navigate('/espace-etudiant'); setMenuOpen(false) }}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: COLORS.greenPale, color: COLORS.green, border: `1px solid ${COLORS.green}`, borderRadius: 10, padding: '12px', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                  <BookOpen size={16} /> Mon espace
                </button>
                <button onClick={() => { navigate('/inscription'); setMenuOpen(false) }}
                  style={{ flex: 1, background: COLORS.green, color: '#fff', border: 'none', borderRadius: 10, padding: '12px', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                  S'inscrire
                </button>
              </div>
            </div>
          )}
        </nav>

        {/* ── HERO ── */}
        <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
          <img src={heroImage} alt="hero" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10,40,10,0.92) 0%, rgba(46,125,50,0.65) 100%)' }} />
          <div style={{ position: 'relative', maxWidth: 1200, width: '100%', margin: '0 auto', padding: '120px 5% 80px' }}>

            {vagueActive && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: COLORS.yellow, borderRadius: 100, padding: '6px 18px', marginBottom: 24 }}>
                <div style={{ width: 7, height: 7, background: COLORS.dark, borderRadius: '50%', flexShrink: 0 }} />
                <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.dark, whiteSpace: 'nowrap' }}>
                  {vagueActive.numero}ᵉ vague — Rentrée le {new Date(vagueActive.date_rentree).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                </span>
              </div>
            )}

            <h1 style={{ color: '#fff', fontSize: 'clamp(28px, 5vw, 58px)', fontWeight: 800, lineHeight: 1.2, maxWidth: 680, marginBottom: 20 }}>
              Ton permis de conduire,{' '}
              <span style={{ color: COLORS.yellow }}>enfin à ta portée.</span>
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 'clamp(15px, 2vw, 18px)', lineHeight: 1.7, maxWidth: 500, marginBottom: 36 }}>
              Formation flexible, paiement en 3 tranches, partout au Bénin. Plus de 2 000 jeunes déjà formés.
            </p>

            <div className="hero-btns" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 64 }}>
              <button onClick={() => navigate('/inscription')} style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: COLORS.green, color: '#fff', border: 'none',
                borderRadius: 10, padding: '14px 28px', fontSize: 16, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit'
              }}>
                Je m'inscris <ChevronRight size={18} />
              </button>
              <a href="#comment-ca-marche" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: 'rgba(255,255,255,0.12)', color: '#fff',
                border: '1.5px solid rgba(255,255,255,0.35)',
                borderRadius: 10, padding: '14px 28px', fontSize: 16, fontWeight: 600,
                textDecoration: 'none'
              }}>
                En savoir plus
              </a>
            </div>

            {/* Stats */}
            <div className="stats-bar" style={{ display: 'flex', background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(10px)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.15)', overflow: 'hidden', maxWidth: 600 }}>
              {stats.map((s, i) => (
                <div key={i} style={{ flex: '1 1 0', padding: '18px 16px', textAlign: 'center', borderRight: i < stats.length - 1 ? '1px solid rgba(255,255,255,0.15)' : 'none' }}>
                  <p style={{ color: COLORS.yellow, fontSize: 'clamp(18px, 2.5vw, 24px)', fontWeight: 800 }}>{s.val}</p>
                  <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 4 }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── COMMENT CA MARCHE ── */}
        <section id="comment-ca-marche" style={{ padding: '80px 5%', background: COLORS.white }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 52 }}>
              <span className="section-tag" style={{ background: COLORS.greenPale, color: COLORS.green, fontSize: 12, fontWeight: 700, padding: '5px 14px', borderRadius: 100, textTransform: 'uppercase' as const, letterSpacing: '0.08em' }}>Simple & Rapide</span>
              <h2 style={{ fontSize: 'clamp(22px, 3vw, 38px)', fontWeight: 800, marginTop: 14, color: COLORS.dark }}>Comment ça marche ?</h2>
            </div>
            <div className="etapes-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
              {etapes.map((e, i) => (
                <div key={i} style={{ position: 'relative', background: COLORS.grayLight, borderRadius: 20, padding: '32px 28px', border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: -8, right: 14, fontSize: 72, fontWeight: 900, color: COLORS.greenPale, lineHeight: 1, userSelect: 'none' as const }}>{e.num}</div>
                  <div style={{ width: 48, height: 48, background: COLORS.green, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18, flexShrink: 0 }}>
                    <span style={{ color: '#fff', fontSize: 20, fontWeight: 800 }}>{i + 1}</span>
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10, color: COLORS.dark }}>{e.titre}</h3>
                  <p style={{ fontSize: 14, color: COLORS.gray, lineHeight: 1.7 }}>{e.desc}</p>
                  <div style={{ display: 'none' }}><ArrowRight size={20} /></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── TARIFS ── */}
        <section id="tarifs" style={{ padding: '80px 5%', background: COLORS.greenPale }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 52 }}>
              <span className="section-tag" style={{ background: COLORS.yellowLight, color: '#b45309', fontSize: 12, fontWeight: 700, padding: '5px 14px', borderRadius: 100, textTransform: 'uppercase' as const, letterSpacing: '0.08em', border: `1px solid ${COLORS.yellow}` }}>Accessibles à tous</span>
              <h2 style={{ fontSize: 'clamp(22px, 3vw, 38px)', fontWeight: 800, marginTop: 14, marginBottom: 8, color: COLORS.dark }}>Nos tarifs</h2>
              <p style={{ color: COLORS.gray, fontSize: 15 }}>Paiement en 3 tranches sans frais supplémentaires</p>
            </div>
            <div className="tarif-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18 }}>
              {categories.map((cat, i) => (
                <div key={i} className="tarif-card">
                  <div style={{ width: 50, height: 50, background: COLORS.greenPale, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                    {cat.icon}
                  </div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4, color: COLORS.dark }}>{cat.label}</h3>
                  <p style={{ fontSize: 13, color: COLORS.gray, marginBottom: 16 }}>{cat.sub}</p>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                    <span style={{ fontSize: 26, fontWeight: 800, color: COLORS.green }}>{cat.price}</span>
                    <span style={{ fontSize: 13, color: COLORS.gray }}>FCFA</span>
                  </div>
                  <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 5, height: 5, background: COLORS.yellow, borderRadius: '50%' }} />
                    <span style={{ fontSize: 11, color: COLORS.gray }}>Payable en 3 tranches</span>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 36 }}>
              <button onClick={() => navigate('/inscription')}
                style={{ background: COLORS.green, color: '#fff', border: 'none', borderRadius: 12, padding: '13px 32px', fontSize: 15, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                Choisir ma catégorie →
              </button>
            </div>
          </div>
        </section>

        {/* ── A PROPOS ── */}
        <section id="a-propos" style={{ padding: '80px 5%', background: COLORS.white }}>
          <div className="about-grid" style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>
            <div>
              <span className="section-tag" style={{ background: COLORS.greenPale, color: COLORS.green, fontSize: 12, fontWeight: 700, padding: '5px 14px', borderRadius: 100, textTransform: 'uppercase' as const, letterSpacing: '0.08em' }}>À propos</span>
              <h2 style={{ fontSize: 'clamp(22px, 3vw, 36px)', fontWeight: 800, marginTop: 14, marginBottom: 18, lineHeight: 1.25, color: COLORS.dark }}>
                Une initiative de{' '}
                <span style={{ color: COLORS.green }}>La Voix des Étudiants</span>
              </h2>
              <p style={{ fontSize: 15, color: COLORS.gray, lineHeight: 1.8, marginBottom: 16 }}>
                Le projet <strong>Permis Étudiant Plus</strong> est porté par l'ONG <strong>La Voix des Étudiants</strong>, fondée par Habib Ahandessi. Notre mission est de lever les barrières financières qui empêchent les jeunes béninois d'accéder au permis de conduire.
              </p>
              <p style={{ fontSize: 15, color: COLORS.gray, lineHeight: 1.8, marginBottom: 28 }}>
                Plus de 25 vagues organisées, 2 000 étudiants formés, présence dans 8 villes du Bénin.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[['Paiement flexible', '3 tranches sans intérêts'], ['Formation adaptée', 'Matin, soir, week-end, en ligne'], ['Encadrement sérieux', 'Moniteurs certifiés']].map(([t, d]) => (
                  <div key={t} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{ width: 18, height: 18, background: COLORS.yellow, borderRadius: '50%', flexShrink: 0, marginTop: 3 }} />
                    <div>
                      <p style={{ fontWeight: 700, fontSize: 14, color: COLORS.dark }}>{t}</p>
                      <p style={{ fontSize: 13, color: COLORS.gray, marginTop: 2 }}>{d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="about-img" style={{ position: 'relative' }}>
              <img src={aboutImage} alt="À propos" style={{ width: '100%', borderRadius: 24, objectFit: 'cover', height: 420, display: 'block', boxShadow: '0 20px 60px rgba(0,0,0,0.12)' }} />
              <div style={{ position: 'absolute', bottom: -20, left: -20, background: COLORS.green, borderRadius: 16, padding: '18px 22px', color: '#fff', boxShadow: '0 8px 24px rgba(46,125,50,0.3)' }}>
                <p style={{ fontSize: 28, fontWeight: 800 }}>2 000+</p>
                <p style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>Étudiants formés</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── VILLES ── */}
        <section id="villes" style={{ padding: '80px 5%', background: COLORS.grayLight }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
            <span className="section-tag" style={{ background: COLORS.greenPale, color: COLORS.green, fontSize: 12, fontWeight: 700, padding: '5px 14px', borderRadius: 100, textTransform: 'uppercase' as const, letterSpacing: '0.08em' }}>Partout au Bénin</span>
            <h2 style={{ fontSize: 'clamp(22px, 3vw, 38px)', fontWeight: 800, marginTop: 14, marginBottom: 8, color: COLORS.dark }}>Nos villes</h2>
            <p style={{ color: COLORS.gray, fontSize: 15, marginBottom: 36 }}>On vient à toi, où que tu sois</p>
            <div className="villes-grid" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
              {villes.map(ville => (
                <div key={ville} className="ville-pill">
                  <MapPin size={14} color={COLORS.green} />
                  <span style={{ fontSize: 14, fontWeight: 600, color: COLORS.dark }}>{ville}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── ACTUALITES ── */}
        <section id="actualites" style={{ padding: '80px 0', background: COLORS.white }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 5%', marginBottom: 36 }}>
            <span className="section-tag" style={{ background: COLORS.yellowLight, color: '#b45309', fontSize: 12, fontWeight: 700, padding: '5px 14px', borderRadius: 100, textTransform: 'uppercase' as const, letterSpacing: '0.08em', border: `1px solid ${COLORS.yellow}` }}>Restez informés</span>
            <h2 style={{ fontSize: 'clamp(22px, 3vw, 38px)', fontWeight: 800, marginTop: 14, color: COLORS.dark }}>Actualités</h2>
          </div>

          {affiches.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 5%', color: COLORS.gray }}>
              <p style={{ fontSize: 15 }}>Aucune actualité pour le moment.</p>
            </div>
          ) : (
            <div ref={carouselRef} style={{
              display: 'flex', gap: 20,
              overflowX: 'auto', paddingLeft: '5%', paddingRight: '5%', paddingBottom: 8,
              scrollbarWidth: 'none' as const, scrollSnapType: 'x mandatory',
            }}>
              {affiches.map((a, idx) => (
                <div key={idx} className="carousel-item carousel-card">
                  <img src={a.image_url} alt={a.titre} style={{ width: '100%', height: 190, objectFit: 'cover', display: 'block' }} />
                  <div style={{ padding: '16px' }}>
                    <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.dark, marginBottom: 6 }}>{a.titre}</h3>
                    {a.description && <p style={{ fontSize: 13, color: COLORS.gray, lineHeight: 1.6, marginBottom: 10 }}>{a.description}</p>}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={12} color={COLORS.gray} />
                      <span style={{ fontSize: 12, color: COLORS.gray }}>
                        {new Date(a.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ── CTA ── */}
        <section style={{ padding: '80px 5%', background: `linear-gradient(135deg, ${COLORS.green}, ${COLORS.greenDark})` }}>
          <div style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
            <h2 style={{ color: '#fff', fontSize: 'clamp(24px, 4vw, 42px)', fontWeight: 800, marginBottom: 14 }}>
              Prêt à obtenir ton permis ?
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 16, marginBottom: 32, lineHeight: 1.7 }}>
              Rejoins la prochaine vague dès maintenant. Places limitées.
            </p>
            <button className="cta-btn" onClick={() => navigate('/inscription')}
              style={{ background: COLORS.yellow, color: COLORS.dark, border: 'none', borderRadius: 12, padding: '14px 36px', fontSize: 16, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>
              S'inscrire maintenant →
            </button>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer style={{ background: '#0A1A0A', padding: '48px 5% 24px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div className="footer-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 36, marginBottom: 40 }}>

              {/* Logo + desc */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                  <div style={{ width: 36, height: 36, background: COLORS.green, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Car size={18} color="#fff" />
                  </div>
                  <div>
                    <p style={{ fontWeight: 800, fontSize: 14, color: '#fff', whiteSpace: 'nowrap' }}>Permis Étudiant+</p>
                    <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', whiteSpace: 'nowrap' }}>ONG La Voix des Étudiants</p>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', lineHeight: 1.7 }}>
                  Rendre le permis accessible à tous les jeunes du Bénin.
                </p>
              </div>

              {/* Liens rapides */}
              <div>
                <p style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Liens rapides</p>
                {[['#comment-ca-marche', 'Comment ça marche'], ['#tarifs', 'Tarifs'], ['#villes', 'Villes'], ['#a-propos', 'À propos']].map(([href, label]) => (
                  <a key={href} href={href} className="footer-link">{label}</a>
                ))}
                <button onClick={() => navigate('/espace-etudiant')}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'rgba(255,255,255,0.45)', fontSize: 13, cursor: 'pointer', padding: 0, marginTop: 4, fontFamily: 'inherit' }}>
                  <BookOpen size={13} /> Espace étudiant
                </button>
              </div>

              {/* Contact */}
              <div>
                <p style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Contact</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Phone size={14} color={COLORS.green} />
                    <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)' }}>+229 01 XX XX XX XX</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Mail size={14} color={COLORS.green} />
                    <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)' }}>contact@permisbenin.bj</span>
                  </div>

                  {/* Bouton WhatsApp */}
                  <a href="https://wa.me/22901XXXXXXXX" target="_blank" rel="noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#25D366', color: '#fff', borderRadius: 8, padding: '9px 16px', fontSize: 13, fontWeight: 600, textDecoration: 'none', marginTop: 4 }}>
                    <MessageCircle size={15} />
                    Nous contacter sur WhatsApp
                  </a>

                  {/* Réseaux sociaux */}
                  <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                    <a href="#" style={{ width: 34, height: 34, background: 'rgba(255,255,255,0.07)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="#fff"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
                    </a>
                    <a href="#" style={{ width: 34, height: 34, background: 'rgba(255,255,255,0.07)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r="1" fill="#fff" stroke="none" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer bottom */}
            <div className="footer-bottom" style={{ borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.25)' }}>
                © 2026 Permis Étudiant Plus — ONG La Voix des Étudiants
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)' }}>Développé par</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.yellow }}>Eriomad</span>
              </div>
              <button onClick={() => navigate('/login')}
                style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.15)', fontSize: 12, cursor: 'pointer', padding: 0, fontFamily: 'inherit' }}>
                Espace admin
              </button>
            </div>
          </div>
        </footer>

      </div>
    </>
  )
}