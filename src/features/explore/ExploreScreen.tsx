import { useState } from 'react'
import { ARENAS } from '../../data/arenas'
import { SPORT_LIST } from '../../data/sports'
import type { SportId } from '../../data/types'
import CourtCard from '../../design-system/CourtCard/CourtCard'
import Icon from '../../design-system/Icon'
import styles from './ExploreScreen.module.css'

export default function ExploreScreen() {
  const [sport, setSport] = useState<SportId | null>(null)
  const arenas = sport ? ARENAS.filter((a) => a.sportIds.includes(sport)) : ARENAS

  return (
    <div>
      <h1 className={styles.title}>Buscar quadra</h1>

      <label className={styles.search}>
        <Icon name="search" size={22} />
        <input placeholder="Arena, bairro ou cidade" />
      </label>

      <div className={styles.chips}>
        <button className={!sport ? styles.chipOn : styles.chip} onClick={() => setSport(null)}>
          Todos
        </button>
        {SPORT_LIST.map((s) => (
          <button
            key={s.id}
            className={sport === s.id ? styles.chipOn : styles.chip}
            onClick={() => setSport(s.id)}
          >
            <span className="material-symbols-rounded" style={{ fontSize: 18 }}>
              {s.icon}
            </span>
            {s.nome}
          </button>
        ))}
      </div>

      <p className={styles.count}>
        <strong>{arenas.length} quadras</strong> livres hoje
      </p>

      <div className={styles.list}>
        {arenas.map((a) => (
          <CourtCard key={a.id} arena={a} />
        ))}
      </div>
    </div>
  )
}
