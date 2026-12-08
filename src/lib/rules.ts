/** Regras do jogo: prazos, pagamento, falta de pagamento, saída, cancelamento e lista de espera. */
import type { Cota, Jogo, Metodo, Pessoa, Regra } from '../data/types'
import { SPORTS } from '../data/sports'
import { HORA, MIN } from './dates'
import { splitCost } from './money'

export const TAXA: Record<Metodo, number> = { pix: 150, cartao: 199 }
export const REGRAS: Record<Regra, string> = {
  cobre: 'O organizador cobre o que faltar',
  cancela: 'Cancelar e devolver para todos',
  divide: 'Dividir o que faltar entre quem pagou',
}
export const COTA_MINIMA = 500
const JANELA = 30 * MIN
export const CHECKOUT = 10 * MIN

// ---------------------------------------------------------------- prazos

/** Regras que dependem de alguém agir depois do prazo têm 30 min a mais para resolver. */
const temJanela = (regra: Regra, garantia?: Metodo) => regra === 'divide' || (regra === 'cobre' && garantia !== 'cartao')

export function prazos(agora: number, inicio: number, regra: Regra, garantia: Metodo | undefined, holdHoras: number) {
  const hold = Math.min(agora + holdHoras * HORA, inicio - 2 * HORA)
  return { hold, cotas: temJanela(regra, garantia) ? hold - JANELA : hold }
}

/** Precisa sobrar pelo menos 30 min para a galera pagar. */
export function regraViavel(agora: number, inicio: number, regra: Regra, garantia: Metodo | undefined, holdHoras: number) {
  return prazos(agora, inicio, regra, garantia, holdHoras).cotas - agora >= JANELA
}

// ---------------------------------------------------------------- leitura

export type StatusVisivel = Jogo['status'] | 'andamento' | 'concluido'

export function statusDe(j: Jogo, agora: number): StatusVisivel {
  if (j.status !== 'confirmado') return j.status
  return agora >= j.fim ? 'concluido' : agora >= j.inicio ? 'andamento' : 'confirmado'
}
export const STATUS_LABEL: Record<StatusVisivel, string> = {
  rascunho: 'Falta pagar sua cota',
  aguardando: 'Aguardando pagamentos',
  confirmado: 'Confirmado',
  andamento: 'Em andamento',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
  expirado: 'Expirado',
}

/** Cotas das vagas do jogo (sem reembolsadas nem valores extras). */
export const cotasDoJogo = (j: Jogo) => j.cotas.filter((c) => !c.complemento && c.status !== 'reembolsada')
export const pagas = (j: Jogo) => cotasDoJogo(j).filter((c) => c.status === 'paga').length
export const pendentes = (j: Jogo) => j.cotas.filter((c) => c.status === 'pendente')
export const somar = (cs: Cota[]) => cs.reduce((t, c) => t + c.valor, 0)
export const cotaBase = (j: Jogo) => Math.floor(j.total / j.vagas)
export const minhaCota = (j: Jogo, id?: string) =>
  j.cotas.find((c) => c.pessoaId === id && !!id && c.status === 'paga' && !c.complemento && !c.coberta)
export const participa = (j: Jogo, id?: string) => !!id && (j.organizadorId === id || !!minhaCota(j, id))
/** Já participou, mesmo que o jogo tenha sido cancelado depois. */
export const participou = (j: Jogo, id?: string) => !!id && (j.organizadorId === id || j.cotas.some((c) => c.pessoaId === id))

export type Cobranca = {
  tipo: 'organizador' | 'cota' | 'complemento' | 'cobertura' | 'vaga'
  valor: number
  semTaxa: boolean
}
export type ErroCobranca = 'ja_pagou' | 'lotado' | 'encerrado'

/** O que esta pessoa tem a pagar neste jogo agora. `vagaId`: vaga oferecida na lista de espera. */
export function cobranca(j: Jogo, id: string, agora: number, vagaId?: string | null): Cobranca | ErroCobranca {
  if (vagaId) {
    const c = j.cotas.find((x) => x.id === vagaId && x.oferecida && x.status === 'paga')
    return c && podeTrocarVaga(j, agora) && !participa(j, id) ? { tipo: 'vaga', valor: c.valor, semTaxa: false } : 'lotado'
  }
  if (j.status === 'rascunho' && j.organizadorId === id) {
    return { tipo: 'organizador', valor: j.integral ? j.total : j.cotas[0].valor, semTaxa: false }
  }
  if (j.status === 'aguardando' && j.resolvendo) {
    const extra = pendentes(j).find((c) => c.complemento && c.pessoaId === id)
    if (extra) return { tipo: 'complemento', valor: extra.valor, semTaxa: true }
    if (j.regra === 'cobre' && j.organizadorId === id) return { tipo: 'cobertura', valor: somar(pendentes(j)), semTaxa: true }
    return minhaCota(j, id) ? 'ja_pagou' : 'encerrado'
  }
  if (minhaCota(j, id)) return 'ja_pagou'
  if (j.status === 'confirmado') return 'lotado'
  if (j.status !== 'aguardando') return 'encerrado'
  const livre = pendentes(j)[0]
  return livre ? { tipo: 'cota', valor: livre.valor, semTaxa: false } : 'lotado'
}

// ---------------------------------------------------------------- mudanças

const confirmar = (j: Jogo, agora: number): Jogo => ({ ...j, status: 'confirmado', resolvendo: false, confirmadoEm: agora })
const confirmarSeCompleto = (j: Jogo, agora: number) => (pendentes(j).length ? j : confirmar(j, agora))

function cobrirPendentes(j: Jogo, agora: number): Jogo {
  const cotas = j.cotas.map((c): Cota =>
    c.status !== 'pendente'
      ? c
      : { ...c, status: 'paga', coberta: true, pessoaId: j.organizadorId, nome: j.organizadorNome, pagaEm: agora, taxa: 0 },
  )
  return confirmar({ ...j, cotas }, agora)
}

export function pagar(j: Jogo, eu: Pessoa, metodo: Metodo, agora: number, vagaId?: string | null): Jogo {
  const c = cobranca(j, eu.id, agora, vagaId)
  if (typeof c === 'string') return j
  const taxa = c.semTaxa ? 0 : TAXA[metodo]
  const quitar = (id: string): Cota[] =>
    j.cotas.map((x) =>
      x.id === id ? { ...x, status: 'paga', pessoaId: eu.id, nome: eu.nome, metodo, taxa, pagaEm: agora } : x,
    )

  switch (c.tipo) {
    case 'organizador': {
      const pago = { ...j, cotas: quitar(j.cotas[0].id) }
      if (j.integral) return cobrirPendentes(pago, agora)
      const p = prazos(agora, j.inicio, j.regra, j.garantia, j.holdHoras)
      return confirmarSeCompleto({ ...pago, status: 'aguardando', prazoCotas: p.cotas, prazoHold: p.hold }, agora)
    }
    case 'cobertura':
      return cobrirPendentes(j, agora)
    case 'vaga': {
      const antiga = j.cotas.find((x) => x.id === vagaId)!
      const cotas = j.cotas.map((x): Cota =>
        x.id === vagaId
          ? { ...x, status: 'reembolsada', oferecida: false, reembolso: { valor: x.valor, em: agora } }
          : x,
      )
      const nova: Cota = {
        id: `${j.id}-c${cotas.length}`, valor: antiga.valor, taxa, status: 'paga',
        pessoaId: eu.id, nome: eu.nome, metodo, pagaEm: agora,
      }
      return { ...j, cotas: [...cotas, nova], fila: j.fila.filter((p) => p.id !== eu.id) }
    }
    case 'complemento':
      return confirmarSeCompleto({ ...j, cotas: quitar(pendentes(j).find((x) => x.complemento && x.pessoaId === eu.id)!.id) }, agora)
    case 'cota':
      return confirmarSeCompleto({ ...j, cotas: quitar(pendentes(j)[0].id) }, agora)
  }
}

/** Termina o jogo: quem pagou recebe tudo de volta, com a taxa. */
export function encerrar(j: Jogo, status: 'cancelado' | 'expirado', agora: number, motivo?: string): Jogo {
  const cotas = j.cotas.map((c): Cota =>
    c.status === 'paga'
      ? { ...c, status: 'reembolsada', reembolso: { valor: c.valor + c.taxa, em: agora } }
      : c.status === 'pendente'
        ? { ...c, status: 'expirada' }
        : c,
  )
  return { ...j, cotas, status, resolvendo: false, encerradoEm: agora, motivo }
}

/** Quem falta é dividido entre quem pagou; cada um precisa aceitar. */
function dividir(j: Jogo, agora: number): Jogo {
  const faltam = somar(pendentes(j))
  const pagantes = cotasDoJogo(j).filter((c) => c.status === 'paga')
  const extra = Math.floor(faltam / (pagantes.length || 1))
  const teto = (cotaBase(j) * j.teto) / 100
  if (!pagantes.length || extra > teto || pagantes.length < SPORTS[j.esporte].min) return encerrar(j, 'expirado', agora)
  const sobra = faltam - extra * pagantes.length
  return {
    ...j,
    resolvendo: true,
    cotas: [
      ...j.cotas.map((c): Cota => (c.status === 'pendente' ? { ...c, status: 'expirada' } : c)),
      ...pagantes.map((c): Cota => ({
        id: `${c.id}-extra`, valor: extra + (c.organizador ? sobra : 0), taxa: 0, complemento: true,
        status: 'pendente', pessoaId: c.pessoaId, nome: c.nome,
      })),
    ],
  }
}

/** Aplica o que o relógio já decidiu. Devolve o mesmo objeto quando nada muda. */
export function passarTempo(j: Jogo, agora: number): Jogo {
  if (j.status === 'rascunho') return agora >= j.criadoEm + CHECKOUT ? encerrar(j, 'expirado', agora) : j
  if (j.status !== 'aguardando') return j
  if (j.resolvendo) return agora >= j.prazoHold! ? encerrar(j, 'expirado', agora) : j
  if (agora < j.prazoCotas!) return j
  if (j.regra === 'cancela') return encerrar(j, 'expirado', agora)
  if (j.regra === 'divide') return dividir(j, agora)
  return j.garantia === 'cartao' ? cobrirPendentes(j, agora) : { ...j, resolvendo: true }
}

export function podeCancelar(j: Jogo, agora: number, cancelHoras: number) {
  return j.status === 'rascunho' || j.status === 'aguardando' || (j.status === 'confirmado' && j.inicio - agora >= cancelHoras * HORA)
}

export const podeSair = (j: Jogo, id?: string) =>
  j.status === 'aguardando' && !j.resolvendo && j.organizadorId !== id && !!minhaCota(j, id)

/** Antes da confirmação: devolve a cota (sem a taxa) e abre a vaga. */
export function sair(j: Jogo, id: string, agora: number): Jogo {
  const minha = minhaCota(j, id)
  if (!minha || !podeSair(j, id)) return j
  const cotas = j.cotas.map((c): Cota =>
    c === minha ? { ...c, status: 'reembolsada', reembolso: { valor: c.valor, em: agora } } : c,
  )
  return { ...j, cotas: [...cotas, { id: `${j.id}-c${cotas.length}`, valor: minha.valor, taxa: 0, status: 'pendente' }] }
}

// ---------------------------------------------------------------- lista de espera

export const podeTrocarVaga = (j: Jogo, agora: number) => j.status === 'confirmado' && agora < j.inicio - HORA

export const podeEntrarNaFila = (j: Jogo, id: string | undefined, agora: number) =>
  (j.status === 'aguardando' || j.status === 'confirmado') &&
  !pendentes(j).length && agora < j.inicio - HORA && j.fila.length < 10 &&
  !participa(j, id) && !j.fila.some((p) => p.id === id)

// ---------------------------------------------------------------- criação

export function novasCotas(id: string, total: number, vagas: number): Cota[] {
  const { cotaBaseCents, cotaOrganizadorCents } = splitCost(total, vagas)
  return Array.from({ length: vagas }, (_, i) => ({
    id: `${id}-c${i}`,
    valor: i ? cotaBaseCents : cotaOrganizadorCents,
    taxa: 0,
    status: 'pendente' as const,
    organizador: i === 0 || undefined,
  }))
}
