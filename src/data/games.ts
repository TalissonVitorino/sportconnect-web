import type { Game, Participant } from './types'

function p(nome: string, pago: boolean, organizador = false): Participant {
  const parts = nome.trim().split(/\s+/)
  const iniciais = (parts[0][0] + (parts[1]?.[0] ?? parts[0][1] ?? '')).toUpperCase()
  return { id: nome.toLowerCase().replace(/\s+/g, '-'), nome, iniciais, pago, organizador }
}

const rachaParticipantes: Participant[] = [
  p('Rafael Souza', true, true),
  p('Bruno Lima', true), p('Caio Mendes', true), p('Diego Alves', true),
  p('Eduardo Pires', true), p('Felipe Rocha', true), p('Gabriel Matos', true), p('Henrique Dias', true),
  p('Igor Prado', false), p('João Melo', false), p('Kaio Reis', false), p('Léo Castro', false),
]

const futsalParticipantes: Participant[] = [
  p('Rafael Souza', true, true),
  p('Gabriel Nunes', true), p('Hugo Dias', true), p('Ivan Pires', true), p('Jonas Rocha', true),
  p('Kleber Sá', true), p('Lucas Melo', true), p('Marco Antunes', true), p('Nando Reis', true), p('Otto Vaz', true),
]

const beachParticipantes: Participant[] = [
  p('Sandra Alves', true), p('Você', true),
]

export const GAMES: Game[] = [
  {
    id: 'racha8',
    titulo: 'Racha dos amigos',
    sportId: 'society',
    arenaId: 'vila-madalena',
    arenaNome: 'Arena Vila Madalena Sports',
    courtNome: 'Society 1',
    quando: 'qua, 25 nov · 20h–21h',
    vagas: 12,
    totalCents: 36000,
    cotaCents: 3000,
    status: 'aguardando',
    voceOrganiza: true,
    prazo: '21h 29min',
    participantes: rachaParticipantes,
  },
  {
    id: 'futsalfirma',
    titulo: 'Futsal da firma',
    sportId: 'futsal',
    arenaId: 'vila-madalena',
    arenaNome: 'Arena Vila Madalena Sports',
    courtNome: 'Quadra Futsal',
    quando: 'ter, 24 nov · 19h–20h',
    vagas: 10,
    totalCents: 24000,
    cotaCents: 2400,
    status: 'confirmado',
    voceOrganiza: true,
    participantes: futsalParticipantes,
  },
  {
    id: 'beachduplas',
    titulo: 'Beach tennis duplas',
    sportId: 'beachtennis',
    arenaId: 'areia-butanta',
    arenaNome: 'Areia Butantã Beach Sports',
    courtNome: 'Areia 1',
    quando: 'ter, 24 nov · 18h–19h',
    vagas: 4,
    totalCents: 15000,
    cotaCents: 3750,
    status: 'aguardando',
    voceOrganiza: false,
    vagasAbertas: 2,
    participantes: beachParticipantes,
  },
]

export const gameById = (id: string) => GAMES.find((g) => g.id === id)
export const pagosCount = (g: Game) => g.participantes.filter((x) => x.pago).length
