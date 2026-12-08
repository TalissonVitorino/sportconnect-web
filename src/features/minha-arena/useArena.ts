import { useOutletContext } from 'react-router-dom'
import type { Arena } from '../../data/types'
import { MINHA_ARENA, RAFAEL } from '../../data/seed'
import { useStore } from '../../state/context'

/** Cada pessoa administra uma arena; Rafael já tem a da demonstração. */
export const arenaIdDe = (usuarioId: string) => (usuarioId === RAFAEL.id ? MINHA_ARENA : `arena-${usuarioId}`)

export function useArena() {
  const { mudar } = useStore()
  const arena = useOutletContext<Arena>()
  const mudarArena = (dados: Partial<Arena>) =>
    mudar((x) => ({ ...x, arenas: x.arenas.map((a) => (a.id === arena.id ? { ...a, ...dados } : a)) }))
  return { arena, mudarArena }
}
