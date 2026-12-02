import { formatBRL, splitCost } from '../../lib/money'
import styles from './PriceBreakdown.module.css'

export const TAXA_CONVENIENCIA_CENTS = 150

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? `${styles.row} ${styles.rowStrong}` : styles.row}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}

export default function PriceBreakdown({ totalCents, vagas }: { totalCents: number; vagas: number }) {
  const { cotaBaseCents } = splitCost(totalCents, vagas)
  const suaCota = cotaBaseCents + TAXA_CONVENIENCIA_CENTS

  return (
    <div className={styles.box}>
      <Row label="Valor da quadra (1h)" value={formatBRL(totalCents)} />
      <Row label={`Rateio em ${vagas} vagas`} value={`${formatBRL(cotaBaseCents)} / pessoa`} />
      <Row label="Taxa de conveniência" value={formatBRL(TAXA_CONVENIENCIA_CENTS)} />
      <div className={styles.total}>
        <span>Sua cota</span>
        <span className={`sc-num ${styles.totalValue}`}>{formatBRL(suaCota)}</span>
      </div>
    </div>
  )
}
