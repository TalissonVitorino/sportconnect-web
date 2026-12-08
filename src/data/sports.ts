import type { Sport, SportId } from './types'

const s = (id: SportId, nome: string, icon: string, min: number, max: number, padrao: number): Sport => ({
  id, nome, icon, min, max, padrao,
})

export const SPORT_LIST: Sport[] = [
  s('society', 'Futebol society', 'sports_soccer', 10, 20, 14),
  s('futsal', 'Futsal', 'sports', 8, 16, 12),
  s('volei', 'Vôlei', 'sports_volleyball', 8, 16, 12),
  s('voleipraia', 'Vôlei de praia', 'beach_access', 4, 12, 4),
  s('futevolei', 'Futevôlei', 'footprint', 4, 8, 4),
  s('beachtennis', 'Beach tennis', 'sunny', 2, 8, 4),
  s('padel', 'Padel', 'pickleball', 2, 4, 4),
  s('tenis', 'Tênis', 'sports_tennis', 2, 4, 2),
  s('basquete', 'Basquete', 'sports_basketball', 6, 15, 10),
  s('handebol', 'Handebol', 'sports_handball', 10, 18, 14),
]

export const SPORTS = Object.fromEntries(SPORT_LIST.map((x) => [x.id, x])) as Record<SportId, Sport>

/** Variáveis CSS da cor do esporte (container / onContainer / acento). */
export function sportVars(id: SportId) {
  return {
    container: `var(--sc-sport-${id}-c)`,
    on: `var(--sc-sport-${id}-on)`,
    accent: `var(--sc-sport-${id}-a)`,
  }
}
