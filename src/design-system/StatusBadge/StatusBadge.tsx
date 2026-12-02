import styles from './StatusBadge.module.css'

export type StatusTone = 'aguardando' | 'confirmado' | 'cancelado' | 'expirado' | 'concluido'

const ICON: Record<StatusTone, string> = {
  aguardando: 'hourglass_top',
  confirmado: 'check_circle',
  cancelado: 'cancel',
  expirado: 'timer_off',
  concluido: 'sports_score',
}

export default function StatusBadge({ tone, label }: { tone: StatusTone; label: string }) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      <span className="material-symbols-rounded fill" style={{ fontSize: 16 }}>
        {ICON[tone]}
      </span>
      {label}
    </span>
  )
}
