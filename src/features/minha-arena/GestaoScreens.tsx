import { useState } from 'react'
import { useStore } from '../../state/context'
import { ocupacao, quadrasDa, repassesDa, slotsDoDia } from '../../lib/agenda'
import { DIA, inicioDoDia, somaDias } from '../../lib/dates'
import { formatBRL } from '../../lib/money'
import Button from '../../design-system/Button/Button'
import { Actions, Chips, Stepper } from '../../design-system/ui/ui'
import { useArena } from './useArena'
import { somaLiquida } from './repasses'
import styles from './MinhaArena.module.css'

export function RelatoriosScreen() {
  const { s, agora } = useStore()
  const { arena } = useArena()
  const [dias, setDias] = useState(7)
  const inicio = agora - dias * DIA
  const quadras = quadrasDa(s, arena.id).map((q) => ({
    q, o: ocupacao(Array.from({ length: dias }, (_, i) => slotsDoDia(s, q, somaDias(inicioDoDia(agora), -i - 1))).flat()),
  }))
  const ofertados = quadras.reduce((t, x) => t + x.o.ofertados, 0)
  const reservados = quadras.reduce((t, x) => t + x.o.reservados, 0)
  const fim = (status: string) => s.jogos.filter((j) => j.arenaId === arena.id && j.status === status && (j.encerradoEm ?? 0) >= inicio).length

  return (
    <>
      <h1>Relatórios</h1>
      <div className={styles.bar}><Chips label="Período" value={dias} onChange={setDias} options={[{ id: 7, nome: 'Últimos 7 dias' }, { id: 30, nome: 'Últimos 30 dias' }]} /></div>
      <dl className={styles.figures}>
        <div><dt>Ocupação</dt><dd className="sc-num">{ofertados ? Math.round((reservados * 100) / ofertados) : 0}%</dd></div>
        <div><dt>Receita líquida recebida</dt><dd className="sc-num">{formatBRL(somaLiquida(repassesDa(s, arena, agora).filter((r) => r.status === 'pago' && r.data >= inicio)))}</dd></div>
        <div><dt>Jogos cancelados</dt><dd className="sc-num">{fim('cancelado')}</dd></div>
        <div><dt>Jogos expirados</dt><dd className="sc-num">{fim('expirado')}</dd></div>
      </dl>
      <section className="sc-section">
        <h2>Ocupação por quadra</h2>
        <ul className={styles.bars}>
          {quadras.map(({ q, o }) => (
            <li key={q.id}>
              <div className={styles.between}><strong>{q.nome}</strong><span>{o.pct}%, {o.reservados} de {o.ofertados} horários reservados</span></div>
              <div className={styles.track}><span style={{ width: `${o.pct}%` }} /></div>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

export function RegrasScreen() {
  const { avisar } = useStore()
  const { arena, mudarArena } = useArena()
  const [hold, setHold] = useState(arena.holdHoras)
  const [cancel, setCancel] = useState(arena.cancelHoras)
  return (
    <>
      <h1>Regras da arena</h1>
      <div className={`sc-form ${styles.top}`}>
        <section>
          <h2>Tempo de pré-reserva</h2>
          <p>Por quanto tempo seguramos o horário enquanto a galera paga. De 1 a 48 horas.</p>
          <div className={styles.banner}><Stepper label="Tempo de pré-reserva" value={hold} min={1} max={48} onChange={setHold} format={(n) => `${n}h`} /></div>
        </section>
        <section>
          <h2>Cancelamento grátis até</h2>
          <p>Horas antes do jogo em que o organizador ainda cancela sem custo. De 0 a 72 horas.</p>
          <div className={styles.banner}><Stepper label="Cancelamento grátis" value={cancel} min={0} max={72} onChange={setCancel} format={(n) => `${n}h`} /></div>
        </section>
        <Actions><Button onClick={() => { mudarArena({ holdHoras: hold, cancelHoras: cancel }); avisar('Regras salvas. Valem para os próximos jogos.') }}>Salvar regras</Button></Actions>
      </div>
    </>
  )
}
