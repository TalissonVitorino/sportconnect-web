export type SportId =
  | 'society' | 'futsal' | 'volei' | 'voleipraia' | 'futevolei'
  | 'beachtennis' | 'padel' | 'tenis' | 'basquete' | 'handebol'

export type Sport = {
  id: SportId
  nome: string
  icon: string // nome do Material Symbol
}

export type SlotEstado = 'disponivel' | 'ocupado' | 'prereservado'
export type Slot = {
  id: string
  hora: string // "20h"
  estado: SlotEstado
}

export type Court = {
  id: string
  nome: string // "Society 1"
  sportIds: SportId[]
  superficie: string
}

export type Arena = {
  id: string
  nome: string
  bairro: string
  distanciaKm: number
  coberta: boolean
  sportIds: SportId[]
  precoHoraCents: number
  fotoSportId: SportId // cor/ilustração do header do card
  courts: Court[]
  slots: Slot[]
}

export type Participant = {
  id: string
  nome: string
  iniciais: string
  pago: boolean
  organizador?: boolean
}

export type GameStatus = 'aguardando' | 'confirmado' | 'cancelado' | 'expirado' | 'concluido'

export type Game = {
  id: string
  titulo: string
  sportId: SportId
  arenaId: string
  arenaNome: string
  courtNome: string
  quando: string // "qua, 25 nov · 20h–21h"
  vagas: number
  totalCents: number
  cotaCents: number
  status: GameStatus
  voceOrganiza: boolean
  vagasAbertas?: number // para jogos com vaga aberta
  prazo?: string // "21h 29min"
  participantes: Participant[]
}
