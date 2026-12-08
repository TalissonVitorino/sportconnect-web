/** Horários das quadras e números da arena, calculados a partir dos jogos e bloqueios. */
import type { Arena, Jogo, Quadra, Repasse, Slot, State } from '../data/types'
import { SPORTS } from '../data/sports'
import { DIA, inicioDoDia, iso, somaDias } from './dates'
import { statusDe } from './rules'

const ocupa = (j: Jogo) => j.status === 'rascunho' || j.status === 'aguardando' || j.status === 'confirmado'

/** Reservas de balcão da demonstração: sempre as mesmas para o mesmo horário. */
function reservaExterna(id: string, pico: boolean) {
  let h = 2166136261
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const r = ((h ^ (h >>> 15)) >>> 0) % 100
  if (pico) return r < 15 ? 'Mensalista' : r < 30 ? 'Reserva por telefone' : undefined
  return r < 8 ? 'Aula' : undefined
}

export const noPico = (q: Quadra, hora: number) => hora >= q.grade.picoInicio && hora < q.grade.picoFim

export function slotId(quadraId: string, inicio: number) {
  const d = new Date(inicio)
  return `${quadraId}_${iso(inicio)}_${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`
}

export function slotsDoDia(s: State, q: Quadra, dia: number): Slot[] {
  const base = new Date(inicioDoDia(dia))
  const fimDoDia = somaDias(base.getTime(), 1)
  const jogos = s.jogos.filter((j) => j.quadraId === q.id && ocupa(j) && j.inicio >= base.getTime() && j.inicio < fimDoDia)
  const lista: Slot[] = []
  const aberta = q.grade.dias.includes(base.getDay())
  for (let m = q.grade.abre * 60; aberta && m + q.grade.duracao <= q.grade.fecha * 60; m += q.grade.duracao) {
    const inicio = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, m).getTime()
    const id = slotId(q.id, inicio)
    const pico = noPico(q, m / 60)
    const slot = { id, quadraId: q.id, inicio, fim: inicio + q.grade.duracao * 60_000, preco: Math.round(((pico ? q.precoPico : q.preco) * q.grade.duracao) / 60) }
    // Pelo período, não pelo id: a arena pode mudar a duração com jogos já marcados.
    const jogo = jogos.find((j) => j.inicio < slot.fim && j.fim > slot.inicio)
    const manual = s.bloqueios[id]
    const externa = manual === undefined && !q.id.startsWith('nova-') ? reservaExterna(id, pico) : undefined
    lista.push(
      jogo
        ? { ...slot, estado: jogo.status === 'confirmado' ? 'reservado' : 'prereservado', jogoId: jogo.id }
        : manual
          ? { ...slot, estado: 'bloqueado', nota: manual }
          : externa
            ? { ...slot, estado: 'reservado', nota: externa }
            : { ...slot, estado: 'livre' },
    )
  }
  // Jogos marcados antes de a arena reduzir o funcionamento continuam na agenda.
  for (const j of jogos) {
    if (!lista.some((x) => x.jogoId === j.id)) {
      lista.push({ id: j.slotId, quadraId: q.id, inicio: j.inicio, fim: j.fim, preco: j.total, estado: j.status === 'confirmado' ? 'reservado' : 'prereservado', jogoId: j.id })
    }
  }
  return lista.sort((a, b) => a.inicio - b.inicio)
}

export function acharSlot(s: State, id: string | null) {
  const [quadraId, dia] = (id ?? '').split('_')
  const quadra = s.quadras.find((q) => q.id === quadraId)
  const m = dia?.match(/^(\d{4})-(\d\d)-(\d\d)$/)
  if (!quadra || !m) return undefined
  const slot = slotsDoDia(s, quadra, new Date(+m[1], +m[2] - 1, +m[3]).getTime()).find((x) => x.id === id)
  return slot && { slot, quadra, arena: s.arenas.find((a) => a.id === quadra.arenaId)! }
}

export const quadrasDa = (s: State, arenaId: string) => s.quadras.filter((q) => q.arenaId === arenaId)
export const ocupado = (x: Slot) => x.estado === 'reservado' || x.estado === 'prereservado'

export function ocupacao(slots: Slot[]) {
  const ofertados = slots.filter((x) => x.estado !== 'bloqueado').length
  return { ofertados, reservados: slots.filter(ocupado).length, pct: ofertados ? Math.round((slots.filter(ocupado).length * 100) / ofertados) : 0 }
}

// ---------------------------------------------------------------- repasses

export const COMISSAO: Record<Arena['plano'], number> = { basico: 8, pro: 4 }

export function repasseDe(bruto: number, plano: Arena['plano']) {
  const taxa = Math.floor((bruto * COMISSAO[plano] + 50) / 100)
  return { bruto, taxa, liquido: bruto - taxa }
}

/** O repasse sai no próximo dia útil depois do jogo. */
export function proximoDiaUtil(ms: number) {
  let d = somaDias(inicioDoDia(ms), 1)
  while ([0, 6].includes(new Date(d).getDay())) d = somaDias(d, 1)
  return d
}

export function repassesDa(s: State, arena: Arena, agora: number): Repasse[] {
  const quadras = quadrasDa(s, arena.id)
  const jogos = s.jogos
    .filter((j) => j.arenaId === arena.id && j.status === 'confirmado')
    .map((j): Repasse => {
      const data = proximoDiaUtil(j.fim)
      return {
        id: j.id, jogoId: j.id, data, descricao: `${SPORTS[j.esporte].nome}, ${s.quadras.find((q) => q.id === j.quadraId)?.nome}`,
        ...repasseDe(j.total, arena.plano), status: statusDe(j, agora) === 'concluido' && data <= agora ? 'pago' : 'programado',
      }
    })
  // Histórico da demonstração; um deles fica retido até a conta ser conferida.
  const antigos = arena.avaliacoes && quadras.length
    ? [4, 6, 8, 10, 12].map((dias, i): Repasse => {
        const q = quadras[i % quadras.length]
        return {
          id: `antigo-${i}`, data: proximoDiaUtil(agora - dias * DIA), descricao: `${SPORTS[q.esportes[0].id].nome}, ${q.nome}`,
          ...repasseDe(q.precoPico, arena.plano), status: i === 1 && !arena.chavePix ? 'retido' : 'pago',
        }
      })
    : []
  return [...jogos, ...antigos].sort((a, b) => b.data - a.data)
}
