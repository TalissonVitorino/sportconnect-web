import { NavLink } from 'react-router-dom'
import Icon from '../Icon'
import styles from './BottomNav.module.css'

const items = [
  { to: '/', icon: 'home', label: 'Início', end: true },
  { to: '/jogos', icon: 'sports_score', label: 'Jogos', end: false },
  { to: '/buscar', icon: 'search', label: 'Buscar', end: false },
  { to: '/perfil', icon: 'person', label: 'Perfil', end: false },
]

export default function BottomNav() {
  return (
    <nav className={styles.nav}>
      {items.map((it) => (
        <NavLink key={it.to} to={it.to} end={it.end} className={styles.item}>
          {({ isActive }) => (
            <>
              <span className={isActive ? `${styles.pill} ${styles.pillActive}` : styles.pill}>
                <Icon name={it.icon} size={24} fill={isActive} />
              </span>
              <span className={isActive ? `${styles.label} ${styles.labelActive}` : styles.label}>
                {it.label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
