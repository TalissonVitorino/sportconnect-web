import type { SportId } from '../../data/types'
import { sportVars } from '../../data/sports'

const CAMPO = 'M140 75a20 20 0 1 0 40 0a20 20 0 1 0-40 0M34 52h40v46H34M286 52h-40v46h40'
// Rede passando um pouco da quadra.
const REDE = 'M160 18v114'
const SAQUE = `${REDE}M96 28v94M224 28v94M96 75h128`
const LINHAS: Partial<Record<SportId, string>> = {
  volei: `${REDE}M118 28v94M202 28v94`, voleipraia: REDE, futevolei: REDE, beachtennis: REDE, tenis: `${SAQUE}M34 40h252M34 110h252`, padel: SAQUE,
  basquete: 'M140 75a20 20 0 1 0 40 0a20 20 0 1 0-40 0M34 60h46v30H34M286 60h-46v30h46M34 36h20a39 39 0 0 1 0 78h-20M286 36h-20a39 39 0 0 0 0 78h20',
}

/** Ilustração estilizada de quadra (linhas de cal) na cor do esporte — como os cards do app. */
export default function CourtGraphic({ sportId, height = 150 }: { sportId: SportId; height?: number | string }) {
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
          <path d={LINHAS[sportId] ?? CAMPO} />
        </g>
      </svg>
    </div>
  )
}
