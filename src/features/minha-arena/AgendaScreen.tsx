import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { Slot } from '../../data/types'
import { useStore } from '../../state/context'
import { quadrasDa, slotsDoDia } from '../../lib/agenda'
import { DIA, deIso, diaCurto, diaMes, diaRelativo, hora, inicioDoDia, iso, periodo, somaDias } from '../../lib/dates'
import { pagas, statusDe, STATUS_LABEL } from '../../lib/rules'
import Button from '../../design-system/Button/Button'
import Icon from '../../design-system/Icon'
import { Actions, Chips, Empty, Modal } from '../../design-system/ui/ui'
import { useArena } from './useArena'
import styles from './MinhaArena.module.css'

const MOTIVOS = ['Reserva por telefone', 'Manutenção', 'Aula', 'Outro']

export default function AgendaScreen() {
  const { s, agora, mudar, avisar } = useStore()
  const { arena } = useArena()
  const [params, setParams] = useSearchParams()
  const [aberto, setAberto] = useState<Slot | null>(null)
  const [motivo, setMotivo] = useState(MOTIVOS[0])

  const quadras = quadrasDa(s, arena.id)
  if (!quadras.length) {
    return <Empty title="Cadastre sua primeira quadra" action={{ label: 'Adicionar quadra', to: '/minha-arena/quadras/nova' }}>A agenda aparece aqui em seguida.</Empty>
  }
  const semanal = params.get('ver') === 'semana'
  const dia = deIso(params.get('dia'), agora)
  const quadra = quadras.find((q) => q.id === params.get('quadra')) ?? quadras[0]
  const segunda = somaDias(dia, -((new Date(dia).getDay() + 6) % 7))
  const ir = (novo: Record<string, string>) => setParams({ ...Object.fromEntries(params), ...novo }, { replace: true })
  const passo = semanal ? 7 : 1

  const colunas = semanal
    ? Array.from({ length: 7 }, (_, i) => somaDias(segunda, i)).map((d) => ({ id: iso(d), nome: diaCurto(d).replace(/ \S+$/, ''), slots: slotsDoDia(s, quadra, d) }))
    : quadras.map((q) => ({ id: q.id, nome: q.nome, slots: slotsDoDia(s, q, dia) }))
  // Minutos desde a meia-noite: alinha dias e quadras com durações diferentes.
  const minuto = (ms: number) => new Date(ms).getHours() * 60 + new Date(ms).getMinutes()
  const linhas = [...new Set(colunas.flatMap((c) => c.slots.map((x) => minuto(x.inicio))))].sort((a, b) => a - b)
  const hojeVisivel = semanal ? agora >= segunda && agora < somaDias(segunda, 7) : inicioDoDia(agora) === dia
  const linhaAtual = hojeVisivel ? linhas.findLast((m) => m <= minuto(agora) && minuto(agora) - m < 90) : undefined

  function mudarHorario(texto: string, aviso: string) {
    mudar((x) => ({ ...x, bloqueios: { ...x.bloqueios, [aberto!.id]: texto } }))
    setAberto(null)
    avisar(aviso)
  }

  const duraAte = (x: Slot) => minuto(x.inicio) + (x.fim - x.inicio) / 60_000

  /** Um horário longo ocupa as linhas que ele atravessa. */
  function celula(slots: Slot[], m: number, coluna: string, id: string) {
    const x = slots.find((y) => minuto(y.inicio) === m)
    if (!x && slots.some((y) => minuto(y.inicio) < m && m < duraAte(y))) return null
    return (
      <td key={id} rowSpan={x && linhas.filter((l) => l >= m && l < duraAte(x)).length}>
        {x ? horario(x, coluna) : <span className={styles.closed}>Fechado</span>}
      </td>
    )
  }

  function horario(x: Slot, coluna: string) {
    const j = s.jogos.find((y) => y.id === x.jogoId)
    const rotulo = `${coluna}, ${hora(x.inicio)}`
    if (j) {
      return (
        <Link to={`/minha-arena/reserva/${j.id}`} className={styles[x.estado]} aria-label={`${rotulo}: ${j.titulo}, ${STATUS_LABEL[statusDe(j, agora)]}`}>
          <strong>{j.titulo}</strong>
          <span>{j.status === 'confirmado' ? STATUS_LABEL[statusDe(j, agora)] : `${pagas(j)} de ${j.vagas} pagas`}</span>
        </Link>
      )
    }
    const passou = x.fim <= agora
    return (
      <button type="button" disabled={passou} className={styles[x.estado]} aria-label={`${rotulo}: ${x.nota ?? 'Livre'}`} onClick={() => { setMotivo(MOTIVOS[0]); setAberto(x) }}>
        {x.estado === 'livre' ? (passou ? 'Não usado' : 'Livre') : <><strong>{x.nota}</strong><span>{x.estado === 'bloqueado' ? 'Bloqueado' : 'Reservado'}</span></>}
      </button>
    )
  }

  return (
    <>
      <h1>Agenda</h1>
      <div className={styles.bar}>
        <Chips label="Ver por" value={semanal ? 'semana' : 'dia'} options={[{ id: 'dia', nome: 'Dia' }, { id: 'semana', nome: 'Semana' }]} onChange={(v) => ir({ ver: v })} />
        <div className={styles.pager}>
          <button type="button" aria-label={semanal ? 'Semana anterior' : 'Dia anterior'} onClick={() => ir({ dia: iso(somaDias(dia, -passo)) })}><Icon name="chevron_left" size={28} /></button>
          <strong aria-live="polite">{semanal ? `${diaMes(segunda)} a ${diaMes(somaDias(segunda, 6))}` : Math.abs(dia - inicioDoDia(agora)) < 2 * DIA ? diaRelativo(dia, agora) : diaCurto(dia)}</strong>
          <button type="button" aria-label={semanal ? 'Próxima semana' : 'Próximo dia'} onClick={() => ir({ dia: iso(somaDias(dia, passo)) })}><Icon name="chevron_right" size={28} /></button>
        </div>
        {!hojeVisivel && <Button variant="text" onClick={() => ir({ dia: iso(agora) })}>Ir para hoje</Button>}
      </div>
      {semanal && <Chips label="Quadra" value={quadra.id} options={quadras.map((q) => ({ id: q.id, nome: q.nome }))} onChange={(id) => ir({ quadra: id })} />}
      <p className={styles.tip}>Escolha um horário livre para bloquear ou uma reserva para ver os detalhes.</p>
      {linhas.length === 0 ? <Empty title="A arena não abre neste dia" /> : (
        <div className={styles.scroll} tabIndex={0} role="region" aria-label="Horários">
          <table className={styles.agenda} style={{ minWidth: `${4.5 + colunas.length * 8.5}rem` }}>
            <thead><tr><th scope="col">Hora</th>{colunas.map((c) => <th key={c.id} scope="col">{c.nome}</th>)}</tr></thead>
            <tbody>
              {linhas.map((m) => (
                <tr key={m} className={m === linhaAtual ? styles.now : undefined}>
                  <th scope="row">{Math.floor(m / 60)}h{m % 60 || ''}{m === linhaAtual && <small>Agora</small>}</th>
                  {colunas.map((c) => celula(c.slots, m, c.nome, c.id))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {aberto && (
        <Modal title={aberto.estado === 'livre' ? 'Bloquear horário' : 'Liberar este horário?'} onClose={() => setAberto(null)}>
          <p><strong>{quadras.find((q) => q.id === aberto.quadraId)?.nome}</strong>, {periodo(aberto)}</p>
          {aberto.estado === 'livre' ? (
            <>
              <p>Motivo do bloqueio</p>
              <Chips label="Motivo do bloqueio" value={motivo} options={MOTIVOS.map((m) => ({ id: m, nome: m }))} onChange={setMotivo} />
            </>
          ) : (
            <p>{aberto.estado === 'bloqueado' ? `Motivo do bloqueio: ${aberto.nota}.` : `Reserva feita fora do site (${aberto.nota}), sem cotas nem repasse.`} O horário volta a aparecer para os atletas.</p>
          )}
          <Actions>
            <Button variant="outline" onClick={() => setAberto(null)}>Voltar</Button>
            {aberto.estado === 'livre'
              ? <Button onClick={() => mudarHorario(motivo, 'Horário bloqueado.')}>Bloquear horário</Button>
              : <Button onClick={() => mudarHorario('', 'Horário liberado.')}>Liberar horário</Button>}
          </Actions>
        </Modal>
      )}
    </>
  )
}
