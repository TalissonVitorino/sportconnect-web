import { useNavigate, useParams } from 'react-router-dom'
import { useGameFlow } from '../../state/GameFlowContext'
import { formatBRL } from '../../lib/money'
import SportBadge from '../../design-system/SportBadge/SportBadge'
import StatusBadge from '../../design-system/StatusBadge/StatusBadge'
import SplitProgress from '../../design-system/SplitProgress/SplitProgress'
import Button from '../../design-system/Button/Button'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import Icon from '../../design-system/Icon'
import styles from './GameScreen.module.css'

export default function GameScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getGame } = useGameFlow()
  const game = id ? getGame(id) : undefined

  if (!game) {
    return (
      <div>
        <ScreenHeader title="Jogo" />
        <p>Jogo não encontrado.</p>
      </div>
    )
  }

  const pagos = game.participantes.filter((p) => p.pago).length
  const confirmado = game.status === 'confirmado'
  const tone = confirmado ? 'confirmado' : 'aguardando'
  const label = confirmado ? 'Confirmado' : `Pré-reserva · ${pagos} de ${game.vagas} pagas`

  function compartilhar() {
    navigator.clipboard?.writeText(window.location.href)
    alert('Link do convite copiado! É só mandar no grupo.')
  }

  return (
    <div className={styles.screen}>
      <ScreenHeader title={game.titulo} />

      <div className={styles.topRow}>
        <SportBadge sportId={game.sportId} size={56} />
        <div className={styles.topInfo}>
          <StatusBadge tone={tone} label={label} />
          <p className={styles.meta}>
            <Icon name="stadium" size={16} /> {game.arenaNome} · {game.courtNome}
          </p>
          <p className={styles.meta}>
            <Icon name="schedule" size={16} /> {game.quando}
          </p>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHead}>
          <span className="sc-num" style={{ fontSize: 30 }}>
            {pagos}/{game.vagas}
          </span>
          <span className={styles.cardHeadLabel}>cotas pagas · {formatBRL(game.cotaCents)} cada</span>
        </div>
        <SplitProgress pagos={pagos} total={game.vagas} />
      </div>

      <h2 className={styles.section}>Quem vai jogar</h2>
      <ul className={styles.list}>
        {game.participantes.map((p) => (
          <li key={p.id} className={styles.row}>
            <span className={styles.avatar}>{p.iniciais}</span>
            <span className={styles.nome}>
              {p.nome}
              {p.organizador && <span className={styles.orgTag}>organizador</span>}
            </span>
            <span className={p.pago ? styles.pago : styles.pend}>
              <Icon name={p.pago ? 'check_circle' : 'hourglass_top'} size={18} fill={p.pago} />
              {p.pago ? 'Pago' : 'Pendente'}
            </span>
          </li>
        ))}
      </ul>

      <div className={styles.footer}>
        <Button variant="outline" icon="share" onClick={compartilhar}>
          Convite
        </Button>
        {confirmado ? (
          <Button variant="primary" full icon="check_circle" onClick={() => navigate(`/confirmado/${game.id}`)}>
            Ver confirmação
          </Button>
        ) : (
          <Button variant="bright" full icon="qr_code_2" onClick={() => navigate(`/pagar/${game.id}`)}>
            Pagar minha cota
          </Button>
        )}
      </div>
    </div>
  )
}
