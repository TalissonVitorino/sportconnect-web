import styles from './SplitProgress.module.css'

/** Barra segmentada de cotas pagas (X de N), como no app. */
export default function SplitProgress({ pagos, total }: { pagos: number; total: number }) {
  return (
    <div
      className={styles.bar}
      role="progressbar"
      aria-valuenow={pagos}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-label={`${pagos} de ${total} cotas pagas`}
    >
      {Array.from({ length: total }).map((_, i) => (
        <span key={i} className={i < pagos ? `${styles.seg} ${styles.on}` : styles.seg} />
      ))}
    </div>
  )
}
