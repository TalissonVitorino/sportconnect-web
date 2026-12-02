import { useNavigate } from 'react-router-dom'
import type { Arena } from '../../data/types'
import { SPORTS, sportVars } from '../../data/sports'
import { formatBRL, splitCost } from '../../lib/money'
import Icon from '../Icon'
import CourtGraphic from '../CourtGraphic/CourtGraphic'
import styles from './CourtCard.module.css'

export default function CourtCard({ arena }: { arena: Arena }) {
  const navigate = useNavigate()
  const porPessoa = splitCost(arena.precoHoraCents, 4).cotaBaseCents

  return (
    <article className={styles.card} onClick={() => navigate(`/arena/${arena.id}`)}>
      <div className={styles.header}>
        <CourtGraphic sportId={arena.fotoSportId} height={150} />
        <span className={styles.dist}>
          <Icon name="location_on" size={15} /> {arena.distanciaKm.toString().replace('.', ',')} km
        </span>
      </div>
      <div className={styles.body}>
        <h3 className={styles.name}>{arena.nome}</h3>
        <p className={styles.sub}>
          {arena.courts[0].nome} · {arena.courts[0].superficie}
        </p>
        <div className={styles.row}>
          <div className={styles.sports}>
            {arena.sportIds.slice(0, 3).map((sid) => {
              const v = sportVars(sid)
              return (
                <span key={sid} className={styles.sportDot} style={{ background: v.container }} title={SPORTS[sid].nome}>
                  <span className="material-symbols-rounded fill" style={{ color: v.accent, fontSize: 18 }}>
                    {SPORTS[sid].icon}
                  </span>
                </span>
              )
            })}
          </div>
          <div className={styles.price}>
            <span className={styles.priceLabel}>a partir de</span>{' '}
            <span className="sc-num">{formatBRL(arena.precoHoraCents)}</span>
            <span className={styles.priceUnit}>/h</span>
          </div>
        </div>
        <p className={styles.perPerson}>≈ {formatBRL(porPessoa)} por pessoa com 4 vagas</p>
        <div className={styles.slots}>
          {arena.slots
            .filter((s) => s.estado === 'disponivel')
            .slice(0, 3)
            .map((s) => (
              <span key={s.id} className={styles.slot}>
                {s.hora}
              </span>
            ))}
        </div>
      </div>
    </article>
  )
}
