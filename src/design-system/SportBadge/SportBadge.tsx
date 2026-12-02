import type { CSSProperties } from 'react'
import type { SportId } from '../../data/types'
import { SPORTS, sportVars } from '../../data/sports'
import styles from './SportBadge.module.css'

/** Círculo com a cor e o ícone do esporte. */
export default function SportBadge({ sportId, size = 48 }: { sportId: SportId; size?: number }) {
  const v = sportVars(sportId)
  return (
    <span className={styles.circle} style={{ width: size, height: size, background: v.container } as CSSProperties}>
      <span className="material-symbols-rounded fill" style={{ color: v.accent, fontSize: Math.round(size * 0.5) }}>
        {SPORTS[sportId].icon}
      </span>
    </span>
  )
}
