import Icon from '../Icon'
import { formatBRL } from '../../lib/money'
import styles from './PixSheet.module.css'

const PIX_CODE =
  '00020126580014br.gov.bcb.pix0136racha-vila-madalena@sportconnect52040000530398654041500.005802BR6009SAO PAULO62070503***6304A1B2'

function FakeQR() {
  const n = 23
  const cells: boolean[] = []
  for (let i = 0; i < n * n; i++) {
    cells.push((i * 7 + (i % 5) * 13 + Math.floor(i / n) * 11) % 3 === 0)
  }
  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7)
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className={styles.qr} shapeRendering="crispEdges" role="img" aria-label="QR Code Pix (demonstração)">
      <rect width={n} height={n} fill="#fff" />
      {cells.map((on, i) => {
        const r = Math.floor(i / n)
        const c = i % n
        if (!on || isFinder(r, c)) return null
        return <rect key={i} x={c} y={r} width="1" height="1" fill="#191C19" />
      })}
      {([[0, 0], [n - 7, 0], [0, n - 7]] as const).map(([x, y], k) => (
        <g key={k} fill="#191C19">
          <rect x={x} y={y} width="7" height="7" />
          <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
          <rect x={x + 2} y={y + 2} width="3" height="3" />
        </g>
      ))}
    </svg>
  )
}

export default function PixSheet({
  valorCents,
  status,
  onCopy,
}: {
  valorCents: number
  status: 'aguardando' | 'pago'
  onCopy?: () => void
}) {
  return (
    <div className={styles.sheet}>
      <span className={styles.label}>Valor da sua cota</span>
      <span className={`sc-num ${styles.value}`}>{formatBRL(valorCents)}</span>

      <div className={styles.qrWrap}>
        <FakeQR />
      </div>

      <span className={styles.copyLabel}>Pix copia e cola</span>
      <div className={styles.code}>{PIX_CODE}</div>
      <button type="button" className={styles.copyBtn} onClick={onCopy}>
        <Icon name="content_copy" size={18} /> Copiar código
      </button>

      <div className={status === 'pago' ? styles.pago : styles.aguard}>
        {status === 'pago' ? (
          <>
            <Icon name="check_circle" size={20} fill /> Pagamento confirmado
          </>
        ) : (
          <>
            <span className={styles.spinner} aria-hidden="true" /> Aguardando pagamento…
          </>
        )}
      </div>
    </div>
  )
}
