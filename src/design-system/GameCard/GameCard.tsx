import type { CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Game } from '../../data/types'
import { pagosCount } from '../../data/games'
import { sportVars } from '../../data/sports'
import { formatBRL } from '../../lib/money'
import Icon from '../Icon'
import SportBadge from '../SportBadge/SportBadge'
import StatusBadge from '../StatusBadge/StatusBadge'
import SplitProgress from '../SplitProgress/SplitProgress'
import AvatarStack from '../AvatarStack/AvatarStack'
import styles from './GameCard.module.css'

export default function GameCard({ game }: { game: Game }) {
  const navigate = useNavigate()
  const pagos = pagosCount(game)
  const v = sportVars(game.sportId)

  const tone = game.status === 'confirmado' ? 'confirmado' : 'aguardando'
  const statusLabel =
    game.status === 'confirmado'
      ? 'Confirmado'
      : game.vagasAbertas
        ? `${game.vagasAbertas} vagas abertas de ${game.vagas}`
        : `Pré-reserva · ${pagos} de ${game.vagas} pagas`

  return (
    <article
      className={styles.card}
      style={{ ['--accent']: v.accent } as CSSProperties}
      onClick={() => navigate(`/jogo/${game.id}`)}
    >
      <div className={styles.head}>
        <SportBadge sportId={game.sportId} size={48} />
        <StatusBadge tone={tone} label={statusLabel} />
      </div>

      {game.voceOrganiza && <span className={styles.orgChip}>Você organiza</span>}
      <h3 className={styles.title}>{game.titulo}</h3>

      <p className={styles.meta}>
        <Icon name="stadium" size={18} /> {game.arenaNome} · {game.courtNome}
      </p>
      <p className={styles.meta}>
        <Icon name="schedule" size={18} /> {game.quando}
      </p>

      <div className={styles.progress}>
        <SplitProgress pagos={pagos} total={game.vagas} />
      </div>

      <div className={styles.foot}>
        <AvatarStack participantes={game.participantes} />
        <div className={styles.cota}>
          <span className={styles.cotaLabel}>Sua cota</span>
          <span className={`sc-num ${styles.cotaValue}`}>{formatBRL(game.cotaCents)}</span>
        </div>
        {game.prazo && (
          <div className={styles.prazo}>
            <Icon name="timer" size={18} />
            <span>{game.prazo}</span>
          </div>
        )}
      </div>
    </article>
  )
}
