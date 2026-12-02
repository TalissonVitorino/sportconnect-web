import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import type { Game, Participant, SportId } from '../data/types'
import { GAMES } from '../data/games'
import { splitCost } from '../lib/money'

export type CreateInput = {
  arenaId: string
  arenaNome: string
  courtNome: string
  sportId: SportId
  vagas: number
  totalCents: number
  quando: string
}

type Ctx = {
  games: Game[]
  getGame: (id: string) => Game | undefined
  createGame: (input: CreateInput) => string
  /** Paga a 1ª cota pendente (preferindo a do organizador). Retorna se o jogo fechou. */
  pagarMinhaCota: (gameId: string) => { pagou: Participant | undefined; fechou: boolean }
}

const GameFlowContext = createContext<Ctx | null>(null)

const FAKE_NAMES = [
  'Bruno Lima', 'Caio Mendes', 'Diego Alves', 'Eduardo Pires', 'Felipe Rocha',
  'Gabriel Matos', 'Henrique Dias', 'Igor Prado', 'João Melo', 'Kaio Reis',
  'Léo Castro', 'Marcos Vaz', 'Nando Reis', 'Otto Pires', 'Paulo Sá',
]

function iniciais(nome: string) {
  const parts = nome.trim().split(/\s+/)
  return (parts[0][0] + (parts[1]?.[0] ?? parts[0][1] ?? '')).toUpperCase()
}

export function GameFlowProvider({ children }: { children: ReactNode }) {
  const [games, setGames] = useState<Game[]>(() => structuredClone(GAMES))

  const getGame = useCallback((id: string) => games.find((g) => g.id === id), [games])

  const createGame = useCallback((input: CreateInput) => {
    const id = 'novo-' + Date.now()
    const { cotaBaseCents } = splitCost(input.totalCents, input.vagas)
    // Narrativa da demo: os outros jogadores já pagaram; falta só a sua cota.
    const participantes: Participant[] = [
      { id: 'voce', nome: 'Você', iniciais: 'VC', pago: false, organizador: true },
      ...Array.from({ length: Math.max(0, input.vagas - 1) }).map((_, i) => {
        const nome = FAKE_NAMES[i % FAKE_NAMES.length]
        return { id: `p${i}`, nome, iniciais: iniciais(nome), pago: true }
      }),
    ]
    const game: Game = {
      id,
      titulo: 'Meu racha',
      sportId: input.sportId,
      arenaId: input.arenaId,
      arenaNome: input.arenaNome,
      courtNome: input.courtNome,
      quando: input.quando,
      vagas: input.vagas,
      totalCents: input.totalCents,
      cotaCents: cotaBaseCents,
      status: 'aguardando',
      voceOrganiza: true,
      prazo: '3h 59min',
      participantes,
    }
    setGames((prev) => [game, ...prev])
    return id
  }, [])

  const pagarMinhaCota = useCallback(
    (gameId: string) => {
      const g = games.find((x) => x.id === gameId)
      if (!g) return { pagou: undefined, fechou: false }
      const alvo =
        g.participantes.find((p) => p.organizador && !p.pago) ??
        g.participantes.find((p) => !p.pago)
      if (!alvo) return { pagou: undefined, fechou: g.status === 'confirmado' }

      const participantes = g.participantes.map((p) => (p.id === alvo.id ? { ...p, pago: true } : p))
      const fechou = participantes.filter((p) => p.pago).length >= g.vagas
      setGames((prev) =>
        prev.map((x) =>
          x.id !== gameId
            ? x
            : {
                ...x,
                participantes,
                status: fechou ? 'confirmado' : x.status,
                prazo: fechou ? undefined : x.prazo,
              },
        ),
      )
      return { pagou: alvo, fechou }
    },
    [games],
  )

  return (
    <GameFlowContext.Provider value={{ games, getGame, createGame, pagarMinhaCota }}>
      {children}
    </GameFlowContext.Provider>
  )
}

export function useGameFlow() {
  const ctx = useContext(GameFlowContext)
  if (!ctx) throw new Error('useGameFlow deve ser usado dentro de <GameFlowProvider>')
  return ctx
}
