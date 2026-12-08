import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import type { Jogo } from '../../data/types'
import { SPORTS, sportVars } from '../../data/sports'
import { useStore } from '../../state/context'
import { falta, periodo } from '../../lib/dates'
import { formatBRL } from '../../lib/money'
import { cotaBase, pagas, participa } from '../../lib/rules'
import Icon from '../Icon'
import StatusBadge from '../StatusBadge/StatusBadge'
import SplitProgress from '../SplitProgress/SplitProgress'
import styles from './GameCard.module.css'

export default function GameCard({ jogo: j }: { jogo: Jogo }) {
  const { s, eu, agora } = useStore()
  const prazo = j.status === 'aguardando' ? (j.resolvendo ? j.prazoHold! : j.prazoCotas!) : 0
  const vagas = j.vagas - pagas(j)
  return (
    <Link className={styles.card} to={`/jogo/${j.id}`} style={{ ['--accent']: sportVars(j.esporte).accent } as CSSProperties}>
      <div className={styles.head}>
        <StatusBadge jogo={j} agora={agora} detalhe />
        {j.organizadorId === eu?.id && <span className={styles.orgChip}>Você organiza</span>}
      </div>
      <h3 className={styles.title}>{j.titulo}</h3>
      <p className={styles.meta}><Icon name={SPORTS[j.esporte].icon} size={20} /> {SPORTS[j.esporte].nome}</p>
      <p className={styles.meta}><Icon name="stadium" size={20} /> {s.arenas.find((a) => a.id === j.arenaId)?.nome}</p>
      <p className={styles.meta}><Icon name="schedule" size={20} /> {periodo(j)}</p>
      <div className={styles.progress}><SplitProgress pagos={pagas(j)} total={j.vagas} /></div>
      <div className={styles.foot}>
        <span className={styles.cota}>
          <span className={styles.cotaLabel}>Cota</span>
          <span className={`sc-num ${styles.cotaValue}`}>{formatBRL(cotaBase(j))}</span>
        </span>
        {prazo > agora && (
          <span className={styles.prazo}>
            {participa(j, eu?.id) || !j.aberto ? <><Icon name="timer" size={20} /> Faltam {falta(prazo - agora)}</> : vagas === 1 ? '1 vaga aberta' : `${vagas} vagas abertas`}
          </span>
        )}
      </div>
    </Link>
  )
}
