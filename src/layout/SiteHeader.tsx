import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useStore } from '../state/context'
import { naoLidos } from '../lib/avisos'
import { Avatar } from '../design-system/ui/ui'
import Icon from '../design-system/Icon'
import styles from './SiteHeader.module.css'

const LINKS = [
  { to: '/', label: 'Início' },
  { to: '/buscar', label: 'Buscar quadra' },
  { to: '/jogos', label: 'Meus jogos' },
  { to: '/minha-arena', label: 'Minha Arena' },
]

export default function SiteHeader() {
  const { s, eu, agora } = useStore()
  const [open, setOpen] = useState(false)
  const avisos = naoLidos(s, eu?.id, agora)

  return (
    <header className={styles.header}>
      <div className={`sc-container ${styles.bar}`}>
        <Link to="/" className={styles.logo}>
          <img src="/logo.svg" alt="SportConnect, página inicial" />
        </Link>
        <button type="button" className={styles.toggle} aria-expanded={open} aria-controls="menu-principal" onClick={() => setOpen((v) => !v)}>
          <Icon name={open ? 'close' : 'menu'} size={28} />
          Menu
        </button>
        <nav id="menu-principal" aria-label="Principal" className={open ? `${styles.nav} ${styles.open}` : styles.nav} onClick={() => setOpen(false)}>
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}>
              {l.label}
            </NavLink>
          ))}
          {eu ? (
            <>
              <Link to="/avisos" className={styles.person} aria-label={avisos ? `Avisos, ${avisos} não lidos` : 'Avisos'}>
                <Icon name="notifications" size={26} />
                {avisos > 0 && <span className={styles.badge}>{avisos}</span>}
                <span className={styles.onlyMenu}>Avisos</span>
              </Link>
              <Link to="/perfil" className={styles.person} aria-label="Perfil">
                <Avatar nome={eu.nome} foto={eu.foto} size={40} />
                <span className={styles.onlyMenu}>Perfil</span>
              </Link>
            </>
          ) : (
            <Link to="/entrar" className={styles.link}>Entrar</Link>
          )}
          <Link to="/criar" className={styles.cta}>Criar jogo</Link>
        </nav>
      </div>
    </header>
  )
}
