import type { State } from '../data/types'
import { diaRelativo, hora, quando } from './dates'
import { formatBRL } from './money'
import { minhaCota, pagas, participou, pendentes, somar, statusDe } from './rules'

export type Aviso = { id: string; jogoId: string; titulo: string; texto: string; em: number; icon: string }

/** Avisos calculados a partir da situação dos jogos da pessoa. */
export function avisosDe(s: State, id: string | undefined, agora: number): Aviso[] {
  if (!id) return []
  const lista: Aviso[] = []
  for (const j of s.jogos.filter((x) => participou(x, id))) {
    const add = (tipo: string, titulo: string, texto: string, em: number, icon: string) =>
      lista.push({ id: `${tipo}-${j.id}`, jogoId: j.id, titulo, texto, em, icon })
    const status = statusDe(j, agora)
    const dono = j.organizadorId === id
    const arena = s.arenas.find((a) => a.id === j.arenaId)?.nome

    if (status === 'confirmado' || status === 'andamento')
      add('confirmado', `${j.titulo} confirmado`, `Quadra garantida na ${arena}, ${diaRelativo(j.inicio, agora)} às ${hora(j.inicio)}.`, j.confirmadoEm ?? j.criadoEm, 'check_circle')
    if (status === 'cancelado' || status === 'expirado') {
      const meu = j.cotas.find((c) => c.pessoaId === id && c.reembolso)
      add('fim', `${j.titulo} não vai acontecer`, meu ? `Seu reembolso de ${formatBRL(meu.reembolso!.valor)} já foi pedido.` : 'Nada foi cobrado de você.', j.encerradoEm ?? j.criadoEm, 'event_busy')
    }
    if (j.status !== 'aguardando') continue
    const faltam = pendentes(j)
    if (j.resolvendo) {
      if (dono || faltam.some((c) => c.pessoaId === id))
        add('resolver', `${j.titulo} precisa da sua resposta`, `Responda até ${quando(j.prazoHold!, agora)} para o jogo acontecer.`, j.prazoCotas!, 'priority_high')
    } else if (dono) {
      const ultimo = Math.max(...j.cotas.map((c) => c.pagaEm ?? 0))
      lista.push({
        id: `progresso-${j.id}-${pagas(j)}`, jogoId: j.id, em: ultimo, icon: 'payments',
        titulo: `${pagas(j)} de ${j.vagas} já pagaram ${j.titulo}`,
        texto: `Faltam ${formatBRL(somar(faltam))}. O prazo é ${quando(j.prazoCotas!, agora)}.`,
      })
    } else if (minhaCota(j, id))
      add('pago', 'Pagamento recebido', `Sua vaga no ${j.titulo} está garantida. Agora é com a galera.`, minhaCota(j, id)!.pagaEm!, 'payments')
  }
  return lista.sort((a, b) => b.em - a.em)
}
export const naoLidos = (s: State, id: string | undefined, agora: number) =>
  avisosDe(s, id, agora).filter((a) => !s.avisosLidos.includes(a.id)).length
