import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useGameFlow } from '../../state/GameFlowContext'
import PixSheet from '../../design-system/PixSheet/PixSheet'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import { TAXA_CONVENIENCIA_CENTS } from '../../design-system/PriceBreakdown/PriceBreakdown'
import styles from './PaymentScreen.module.css'

export default function PaymentScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getGame, pagarMinhaCota } = useGameFlow()
  const game = id ? getGame(id) : undefined
  const [status, setStatus] = useState<'aguardando' | 'pago'>('aguardando')

  useEffect(() => {
    if (!id) return
    const pay = setTimeout(() => {
      const { fechou } = pagarMinhaCota(id)
      setStatus('pago')
      const go = setTimeout(() => navigate(fechou ? `/confirmado/${id}` : `/jogo/${id}`), 1400)
      return () => clearTimeout(go)
    }, 2500)
    return () => clearTimeout(pay)
    // roda uma vez ao abrir a tela
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (!game) {
    return (
      <div>
        <ScreenHeader title="Pagamento" />
        <p>Jogo não encontrado.</p>
      </div>
    )
  }

  const valor = game.cotaCents + TAXA_CONVENIENCIA_CENTS

  return (
    <div className={styles.screen}>
      <ScreenHeader title="Pagar via Pix" />
      <PixSheet valorCents={valor} status={status} onCopy={() => {}} />
      <p className={styles.hint}>
        Pagamento simulado — confirma sozinho em alguns segundos, como no app.
      </p>
    </div>
  )
}
