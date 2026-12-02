import type { Arena, Slot, SlotEstado } from './types'

function slots(def: Array<[string, SlotEstado]>): Slot[] {
  return def.map(([hora, estado], i) => ({ id: `s${i}-${hora}`, hora, estado }))
}

export const ARENAS: Arena[] = [
  {
    id: 'vila-madalena',
    nome: 'Arena Vila Madalena Sports',
    bairro: 'Vila Madalena',
    distanciaKm: 1.2,
    coberta: true,
    sportIds: ['society', 'futsal'],
    precoHoraCents: 28000,
    fotoSportId: 'society',
    courts: [
      { id: 'society-1', nome: 'Society 1', sportIds: ['society'], superficie: 'Grama sintética' },
      { id: 'futsal-1', nome: 'Quadra Futsal', sportIds: ['futsal'], superficie: 'Piso emborrachado' },
    ],
    slots: slots([
      ['17h', 'ocupado'], ['18h', 'disponivel'], ['19h', 'disponivel'],
      ['20h', 'disponivel'], ['21h', 'prereservado'], ['22h', 'disponivel'],
    ]),
  },
  {
    id: 'areia-butanta',
    nome: 'Areia Butantã Beach Sports',
    bairro: 'Butantã',
    distanciaKm: 2.9,
    coberta: false,
    sportIds: ['beachtennis', 'voleipraia', 'futevolei'],
    precoHoraCents: 14000,
    fotoSportId: 'beachtennis',
    courts: [
      { id: 'areia-1', nome: 'Areia 1', sportIds: ['beachtennis', 'futevolei'], superficie: 'Areia tratada' },
      { id: 'areia-2', nome: 'Areia 2', sportIds: ['voleipraia'], superficie: 'Areia tratada' },
    ],
    slots: slots([
      ['16h', 'disponivel'], ['17h', 'disponivel'], ['18h', 'ocupado'],
      ['19h', 'disponivel'], ['20h', 'disponivel'], ['21h', 'ocupado'],
    ]),
  },
  {
    id: 'praia-paulista',
    nome: 'Praia Paulista Beach Club',
    bairro: 'Pinheiros',
    distanciaKm: 2.9,
    coberta: false,
    sportIds: ['beachtennis', 'futevolei', 'voleipraia'],
    precoHoraCents: 14000,
    fotoSportId: 'beachtennis',
    courts: [
      { id: 'pp-areia-1', nome: 'Areia 1', sportIds: ['beachtennis'], superficie: 'Areia tratada' },
    ],
    slots: slots([
      ['17h', 'disponivel'], ['18h', 'ocupado'], ['19h', 'disponivel'], ['20h', 'disponivel'],
    ]),
  },
  {
    id: 'central-padel',
    nome: 'Central Padel & Tênis',
    bairro: 'Pinheiros',
    distanciaKm: 3.4,
    coberta: true,
    sportIds: ['padel', 'tenis'],
    precoHoraCents: 16000,
    fotoSportId: 'padel',
    courts: [
      { id: 'padel-1', nome: 'Padel 1', sportIds: ['padel'], superficie: 'Vidro + sintético' },
      { id: 'tenis-1', nome: 'Tênis 1', sportIds: ['tenis'], superficie: 'Saibro' },
    ],
    slots: slots([
      ['18h', 'disponivel'], ['19h', 'ocupado'], ['20h', 'disponivel'], ['21h', 'disponivel'],
    ]),
  },
]

export const arenaById = (id: string) => ARENAS.find((a) => a.id === id)
