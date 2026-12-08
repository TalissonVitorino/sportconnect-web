import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useStore } from '../../state/context'
import { COMISSAO, proximoDiaUtil, repasseDe } from '../../lib/agenda'
import { diaCurto, periodo } from '../../lib/dates'
import { formatBRL } from '../../lib/money'
import { cotasDoJogo, encerrar, pagas } from '../../lib/rules'
import { telefone } from '../../lib/phone'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import StatusBadge from '../../design-system/StatusBadge/StatusBadge'
import SplitProgress from '../../design-system/SplitProgress/SplitProgress'
import Button from '../../design-system/Button/Button'
import { Actions, Avatar, Chips, Empty, Modal, Notice, Values } from '../../design-system/ui/ui'
import { useArena } from './useArena'
import styles from './MinhaArena.module.css'

const MOTIVOS = ['Clima', 'Manutenção', 'Força maior', 'Outro']

export default function ReservaScreen() {
  const { id } = useParams()
  const { s, agora, mudarJogo, avisar } = useStore()
  const { arena } = useArena()
  const [cancelando, setCancelando] = useState(false)
  const [motivo, setMotivo] = useState('')
  const j = s.jogos.find((x) => x.id === id && x.arenaId === arena.id)
  if (!j) return <Empty title="Reserva não encontrada" action={{ label: 'Ver agenda', to: '/minha-arena/agenda' }}>Ela pode ter sido cancelada, ou o horário foi liberado.</Empty>

  const r = repasseDe(j.total, arena.plano)
  const cotas = cotasDoJogo(j).filter((c) => c.status === 'paga')
  const celular = s.usuarios.find((u) => u.id === j.organizadorId)?.celular
  const encerrado = j.status === 'cancelado' || j.status === 'expirado'

  return (
    <>
      <ScreenHeader title={j.titulo} back="/minha-arena/agenda"><div className={styles.tip}><StatusBadge jogo={j} agora={agora} detalhe /></div></ScreenHeader>
      <div className="sc-split">
        <div>
          <p><strong>{s.quadras.find((q) => q.id === j.quadraId)?.nome}</strong>, {periodo(j)}</p>
          <p>Organizador: {j.organizadorNome}{celular && <>, <a href={`tel:+55${celular}`}>{telefone(celular)}</a></>}</p>
          {encerrado ? (
            <div className={styles.banner}><Notice tone="error" icon="cancel">Reserva {j.status === 'cancelado' ? 'cancelada' : 'expirada'}{j.motivo ? `: ${j.motivo}` : ''}. Quem pagou recebe o dinheiro de volta.</Notice></div>
          ) : (
            <section className="sc-section">
              <h2>{pagas(j)} de {j.vagas} cotas pagas</h2>
              <SplitProgress pagos={pagas(j)} total={j.vagas} />
              <ul className={styles.people}>
                {cotas.map((c) => <li key={c.id}><Avatar nome={c.nome!} /> {c.nome}</li>)}
              </ul>
            </section>
          )}
        </div>
        {!encerrado && (
          <aside className="sc-panel sc-sticky sc-stack" aria-label="Valores">
            <div className={styles.wide}>
              <Values rows={[['Valor da reserva', formatBRL(r.bruto)], [`Taxa SportConnect (${COMISSAO[arena.plano]}%)`, `- ${formatBRL(r.taxa)}`]]} total={['Você recebe', formatBRL(r.liquido)]} />
            </div>
            <p className="sc-muted">{j.status === 'confirmado' ? `Repasse em ${diaCurto(proximoDiaUtil(j.fim))}.` : 'Só se o jogo for confirmado.'}</p>
            {j.inicio > agora && <Button variant="danger" full onClick={() => setCancelando(true)}>Cancelar reserva</Button>}
          </aside>
        )}
      </div>
      {cancelando && (
        <Modal title="Cancelar esta reserva?" onClose={() => setCancelando(false)}>
          <p>Todos que pagaram recebem o dinheiro de volta, com a taxa. O cancelamento conta na confiabilidade da arena.</p>
          <p><strong>Motivo</strong></p>
          <Chips label="Motivo" value={motivo} options={MOTIVOS.map((m) => ({ id: m, nome: m }))} onChange={setMotivo} />
          <Actions>
            <Button variant="outline" onClick={() => setCancelando(false)}>Manter reserva</Button>
            <Button
              variant="danger" disabled={!motivo}
              onClick={() => {
                mudarJogo(j.id, (x) => encerrar(x, 'cancelado', Date.now(), motivo === 'Outro' ? 'decisão da arena' : `decisão da arena (${motivo.toLowerCase()})`))
                setCancelando(false)
                avisar('Reserva cancelada. Os reembolsos já foram pedidos.')
              }}
            >
              Cancelar reserva
            </Button>
          </Actions>
        </Modal>
      )}
    </>
  )
}
