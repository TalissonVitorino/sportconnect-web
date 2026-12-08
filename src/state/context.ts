import { createContext, useContext } from 'react'
import type { Jogo, State, Usuario } from '../data/types'

export type Store = {
  s: State
  /** Quem está logado. */
  eu: Usuario | undefined
  /** Relógio do site: anda sozinho e aplica os prazos dos jogos. */
  agora: number
  mudar: (f: (s: State) => State) => void
  mudarJogo: (id: string, f: (j: Jogo) => Jogo) => void
  /** Aviso rápido no rodapé da tela. */
  avisar: (texto: string) => void
  reiniciar: () => void
}

export const StoreContext = createContext<Store | null>(null)

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore deve ser usado dentro de <StoreProvider>')
  return ctx
}
