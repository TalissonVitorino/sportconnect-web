import type { Cota, Jogo, State } from '../data/types'
import { HORA } from './dates'

export type Pagamento = { jogo: Jogo; cota: Cota }

/** Tudo o que a pessoa já pagou, do mais recente para o mais antigo. */
export const pagamentosDe = (s: State, id?: string): Pagamento[] =>
  s.jogos
    .flatMap((jogo) => jogo.cotas.filter((c) => !!id && c.pessoaId === id && c.pagaEm).map((cota) => ({ jogo, cota })))
    .sort((a, b) => b.cota.pagaEm! - a.cota.pagaEm!)

export const reembolsoConcluido = (c: Cota, agora: number) => !!c.reembolso && !c.reembolso.falhou && agora - c.reembolso.em > HORA
