import type { Sport, SportId } from './types'

export const SPORTS: Record<SportId, Sport> = {
  society: { id: 'society', nome: 'Futebol society', icon: 'sports_soccer' },
  futsal: { id: 'futsal', nome: 'Futsal', icon: 'sports' },
  volei: { id: 'volei', nome: 'Vôlei', icon: 'sports_volleyball' },
  voleipraia: { id: 'voleipraia', nome: 'Vôlei de praia', icon: 'beach_access' },
  futevolei: { id: 'futevolei', nome: 'Futevôlei', icon: 'footprint' },
  beachtennis: { id: 'beachtennis', nome: 'Beach tennis', icon: 'sunny' },
  padel: { id: 'padel', nome: 'Padel', icon: 'pickleball' },
  tenis: { id: 'tenis', nome: 'Tênis', icon: 'sports_tennis' },
  basquete: { id: 'basquete', nome: 'Basquete', icon: 'sports_basketball' },
  handebol: { id: 'handebol', nome: 'Handebol', icon: 'sports_handball' },
}

export const SPORT_LIST: Sport[] = Object.values(SPORTS)

/** Variáveis CSS da cor do esporte (container / onContainer / acento). */
export function sportVars(id: SportId) {
  return {
    container: `var(--sc-sport-${id}-c)`,
    on: `var(--sc-sport-${id}-on)`,
    accent: `var(--sc-sport-${id}-a)`,
  }
}
