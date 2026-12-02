import { useNavigate } from 'react-router-dom'
import Icon from '../Icon'
import styles from './ScreenHeader.module.css'

export default function ScreenHeader({ title, onBack }: { title?: string; onBack?: () => void }) {
  const navigate = useNavigate()
  return (
    <header className={styles.header}>
      <button
        type="button"
        className={styles.back}
        onClick={() => (onBack ? onBack() : navigate(-1))}
        aria-label="Voltar"
      >
        <Icon name="arrow_back" size={24} />
      </button>
      {title && <h1 className={styles.title}>{title}</h1>}
    </header>
  )
}
