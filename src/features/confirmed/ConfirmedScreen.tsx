import { useNavigate, useParams } from 'react-router-dom'
import { useGameFlow } from '../../state/GameFlowContext'
import { formatBRL } from '../../lib/money'
import Button from '../../design-system/Button/Button'
import StatusBadge from '../../design-system/StatusBadge/StatusBadge'
import Icon from '../../design-system/Icon'
import styles from './ConfirmedScreen.module.css'

function Row({ icon, label }: { icon: string; label: string }) {
  return (
    <div className={styles.row}>
      <Icon name={icon} size={20} />
      <span>{label}</span>
    </div>
  )
}

export default function ConfirmedScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getGame } = useGameFlow()
  const game = id ? getGame(id) : undefined

  if (!game) return <p>Jogo não encontrado.</p>

  return (
    <div className={styles.screen}>
      <div className={styles.badge}>
        <Icon name="check_circle" size={52} fill />
      </div>
      <h1 className={styles.title}>Fechou o jogo!</h1>
      <p className={styles.sub}>Todas as cotas foram pagas. A quadra está garantida.</p>

      <span className={`sc-num ${styles.total}`}>{formatBRL(game.totalCents)}</span>
      <StatusBadge tone="confirmado" label="Confirmado" />

      <div className={styles.summary}>
        <Row icon="sports" label={game.titulo} />
        <Row icon="stadium" label={`${game.arenaNome} · ${game.courtNome}`} />
        <Row icon="schedule" label={game.quando} />
        <Row icon="group" label={`${game.vagas} jogadores · ${formatBRL(game.cotaCents)} por cota`} />
      </div>

      <div className={styles.actions}>
        <Button variant="primary" full icon="confirmation_number" onClick={() => navigate(`/jogo/${game.id}`)}>
          Ver o jogo
        </Button>
        <Button variant="text" full onClick={() => navigate('/')}>
          Voltar ao início
        </Button>
      </div>
    </div>
  )
}
