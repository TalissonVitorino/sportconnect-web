import type { SportId } from '../../data/types'
import { sportVars } from '../../data/sports'

/** Ilustração estilizada de quadra (linhas de cal) na cor do esporte — como os cards do app. */
export default function CourtGraphic({ sportId, height = 150 }: { sportId: SportId; height?: number }) {
  const v = sportVars(sportId)
  return (
    <div style={{ height, background: v.container, position: 'relative', overflow: 'hidden' }}>
      <svg
        viewBox="0 0 320 150"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        aria-hidden="true"
      >
        <defs>
          <pattern id={`dots-${sportId}`} width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill={v.accent} opacity="0.18" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="320" height="150" fill={`url(#dots-${sportId})`} />
        <g stroke={v.accent} strokeWidth="3" fill="none" opacity="0.85" strokeLinejoin="round">
          <rect x="34" y="28" width="252" height="94" rx="2" />
          <line x1="160" y1="28" x2="160" y2="122" />
          <circle cx="160" cy="75" r="20" />
          <rect x="34" y="52" width="40" height="46" />
          <rect x="246" y="52" width="40" height="46" />
        </g>
      </svg>
    </div>
  )
}
