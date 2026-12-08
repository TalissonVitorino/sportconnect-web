import type { Repasse } from '../../data/types'

/** O primeiro dia com repasse programado e a soma dele. */
export function proximoRepasse(lista: Repasse[]) {
  const programados = lista.filter((r) => r.status === 'programado')
  if (!programados.length) return undefined
  const data = Math.min(...programados.map((r) => r.data))
  return { data, total: somaLiquida(programados.filter((r) => r.data === data)) }
}
export const somaLiquida = (lista: Repasse[]) => lista.reduce((t, r) => t + r.liquido, 0)
