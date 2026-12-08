export const MIN = 60_000
export const HORA = 60 * MIN
export const DIA = 24 * HORA

const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-BR', o)
const limpo = (t: string) => t.replace(/\./g, '').replace(/ de /g, ' ')

/** 20h, 20h30 */
export function hora(ms: number) {
  const d = new Date(ms)
  const m = d.getMinutes()
  return `${d.getHours()}h${m ? String(m).padStart(2, '0') : ''}`
}
/** qua, 25 nov */
export const diaCurto = (ms: number) => limpo(f({ weekday: 'short', day: 'numeric', month: 'short' }).format(ms))
/** 25 nov */
export const diaMes = (ms: number) => limpo(f({ day: 'numeric', month: 'short' }).format(ms))
/** 25/11/2026 */
export const dataCompleta = (ms: number) => f({ day: '2-digit', month: '2-digit', year: 'numeric' }).format(ms)
/** qua */
export const semana = (ms: number) => limpo(f({ weekday: 'short' }).format(ms))

export function inicioDoDia(ms: number) {
  const d = new Date(ms)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}
export function somaDias(ms: number, n: number) {
  const d = new Date(ms)
  d.setDate(d.getDate() + n)
  return d.getTime()
}
/** 2026-11-25, no horário local */
export function iso(ms: number) {
  const d = new Date(ms)
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
}
export function deIso(t: string | null, padrao: number) {
  const m = t?.match(/^(\d{4})-(\d\d)-(\d\d)$/)
  return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : inicioDoDia(padrao)
}

/** hoje, amanhã ou qua, 25 nov */
export function diaRelativo(ms: number, agora: number) {
  const dias = Math.round((inicioDoDia(ms) - inicioDoDia(agora)) / DIA)
  return dias === 0 ? 'hoje' : dias === 1 ? 'amanhã' : diaCurto(ms)
}
/** amanhã às 13h51 */
export const quando = (ms: number, agora: number) => `${diaRelativo(ms, agora)} às ${hora(ms)}`
/** qua, 25 nov, das 20h às 21h */
export const periodo = (j: { inicio: number; fim: number }) => `${diaCurto(j.inicio)}, das ${hora(j.inicio)} às ${hora(j.fim)}`

/** 2 dias, 21h 29min, 12min */
export function falta(ms: number) {
  const min = Math.max(0, Math.ceil(ms / MIN))
  if (min >= 48 * 60) return `${Math.floor(min / 1440)} dias`
  if (min < 60) return `${min}min`
  return `${Math.floor(min / 60)}h${min % 60 ? ` ${min % 60}min` : ''}`
}
/** 09:41 */
export function relogio(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
