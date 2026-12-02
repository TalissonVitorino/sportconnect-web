import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { arenaById } from '../../data/arenas'
import { SPORTS } from '../../data/sports'
import type { Slot } from '../../data/types'
import CourtGraphic from '../../design-system/CourtGraphic/CourtGraphic'
import TimeSlotPicker from '../../design-system/TimeSlotPicker/TimeSlotPicker'
import Button from '../../design-system/Button/Button'
import Icon from '../../design-system/Icon'
import { formatBRL } from '../../lib/money'
import styles from './ArenaScreen.module.css'

export default function ArenaScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const arena = id ? arenaById(id) : undefined
  const [slot, setSlot] = useState<Slot | null>(null)

  if (!arena) return <p>Arena não encontrada.</p>

  return (
    <div className={styles.screen}>
      <div className={styles.hero}>
        <CourtGraphic sportId={arena.fotoSportId} height={190} />
        <button className={styles.backFloat} onClick={() => navigate(-1)} aria-label="Voltar">
          <Icon name="arrow_back" size={24} />
        </button>
      </div>

      <div className={styles.body}>
        <h1 className={styles.name}>{arena.nome}</h1>
        <p className={styles.meta}>
          <Icon name="location_on" size={18} /> {arena.bairro} ·{' '}
          {arena.distanciaKm.toString().replace('.', ',')} km · {arena.coberta ? 'Coberta' : 'Descoberta'}
        </p>

        <div className={styles.sportRow}>
          {arena.sportIds.map((sid) => (
            <span key={sid} className={styles.sportTag}>
              <span className="material-symbols-rounded" style={{ fontSize: 18 }}>
                {SPORTS[sid].icon}
              </span>
              {SPORTS[sid].nome}
            </span>
          ))}
        </div>

        <p className={styles.price}>
          <span className={styles.priceLabel}>Valor da hora</span>{' '}
          <span className="sc-num">{formatBRL(arena.precoHoraCents)}</span>
        </p>

        <h2 className={styles.sectionTitle}>Horários de hoje</h2>
        <TimeSlotPicker slots={arena.slots} selectedId={slot?.id} onSelect={setSlot} />
      </div>

      <div className={styles.footer}>
        <Button
          variant="primary"
          full
          disabled={!slot}
          onClick={() =>
            slot && navigate(`/criar?arena=${arena.id}&slot=${encodeURIComponent(slot.hora)}`)
          }
        >
          {slot ? `Criar jogo às ${slot.hora}` : 'Escolha um horário'}
        </Button>
      </div>
    </div>
  )
}
