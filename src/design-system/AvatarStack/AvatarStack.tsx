import type { Participant } from '../../data/types'
import styles from './AvatarStack.module.css'

export default function AvatarStack({
  participantes,
  max = 4,
}: {
  participantes: Participant[]
  max?: number
}) {
  const shown = participantes.slice(0, max)
  const extra = participantes.length - shown.length
  return (
    <div className={styles.stack}>
      {shown.map((p) => (
        <span key={p.id} className={styles.av} title={p.nome}>
          {p.iniciais}
        </span>
      ))}
      {extra > 0 && <span className={`${styles.av} ${styles.more}`}>+{extra}</span>}
    </div>
  )
}
