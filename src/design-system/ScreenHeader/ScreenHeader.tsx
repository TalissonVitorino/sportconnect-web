import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../Icon'
import styles from './ScreenHeader.module.css'

/** Título da página com "Voltar". Quem chegou direto pelo link volta para `back`. */
export default function ScreenHeader({ title, back, onBack, children }: { title: string; back?: string; onBack?: () => void; children?: ReactNode }) {
  const navigate = useNavigate()
  const voltar = () => (onBack ? onBack() : window.history.state?.idx > 0 ? navigate(-1) : navigate(back!))
  return (
    <header className={styles.header}>
      {(back || onBack) && (
        <button type="button" className={styles.back} onClick={voltar}>
          <Icon name="arrow_back" size={22} /> Voltar
        </button>
      )}
      <h1>{title}</h1>
      {children}
    </header>
  )
}
