import { Link } from 'react-router-dom'
import { useStore } from '../../state/context'
import { ocupacao, quadrasDa, repassesDa, slotsDoDia } from '../../lib/agenda'
import { diaCurto, hora, periodo, quando } from '../../lib/dates'
import { formatBRL } from '../../lib/money'
import { pagas } from '../../lib/rules'
import Button from '../../design-system/Button/Button'
import StatusBadge from '../../design-system/StatusBadge/StatusBadge'
import { Notice, Values } from '../../design-system/ui/ui'
import { useArena } from './useArena'
import { proximoRepasse } from './repasses'
import styles from './MinhaArena.module.css'

export default function PainelScreen() {
  const { s, agora } = useStore()
  const { arena } = useArena()
  const quadras = quadrasDa(s, arena.id)
  const hoje = quadras.flatMap((q) => slotsDoDia(s, q, agora))
  const jogos = s.jogos.filter((j) => j.arenaId === arena.id)
  const holds = jogos.filter((j) => j.status === 'aguardando').sort((a, b) => a.inicio - b.inicio)
  const deHoje = jogos.filter((j) => j.status === 'confirmado' && hoje.some((x) => x.jogoId === j.id)).sort((a, b) => a.inicio - b.inicio)
  const repasses = repassesDa(s, arena, agora)
  const proximo = proximoRepasse(repasses)

  const situacao = (quadraId: string) => {
    const slots = hoje.filter((x) => x.quadraId === quadraId)
    const atual = slots.find((x) => x.inicio <= agora && agora < x.fim)
    const proxima = slots.find((x) => x.inicio > agora && x.estado !== 'livre')
    if (atual && atual.estado !== 'livre') {
      const nome = atual.nota ?? s.jogos.find((j) => j.id === atual.jogoId)?.titulo
      return `${nome}, até as ${hora(atual.fim)}`
    }
    if (!atual) return proxima ? `Fechada agora. Próxima reserva às ${hora(proxima.inicio)}` : 'Fechada agora'
    return proxima ? `Livre até as ${hora(proxima.inicio)}` : 'Livre no resto do dia'
  }

  return (
    <>
      <h1>Painel</h1>
      {repasses.some((r) => r.status === 'retido') && (
        <div className={styles.banner}>
          <Notice tone="warn" icon="warning">Há um repasse retido. <Link to="/minha-arena/cadastro">Informe a chave Pix</Link> para receber.</Notice>
        </div>
      )}
      <div className={`sc-split ${styles.top}`}>
        <div>
          <section>
            <h2>Agora</h2>
            <ul className="sc-lines">
              {quadras.map((q) => <li key={q.id} className={styles.between}><strong>{q.nome}</strong><span>{situacao(q.id)}</span></li>)}
            </ul>
            {!quadras.length && <p>Cadastre a primeira quadra para receber reservas. <Link to="/minha-arena/quadras/nova">Adicionar quadra</Link></p>}
          </section>
          <section className="sc-section">
            <h2>Aguardando pagamento</h2>
            {!holds.length && <p>Nenhuma pré-reserva aguardando pagamento.</p>}
            <ul className="sc-lines">
              {holds.map((j) => (
                <li key={j.id} className={styles.between}>
                  <span><Link to={`/minha-arena/reserva/${j.id}`}><strong>{j.titulo}</strong></Link><br />{periodo(j)}</span>
                  <span>{pagas(j)} de {j.vagas} pagas<br />{j.prazoHold && `Prazo: ${quando(j.prazoHold, agora)}`}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="sc-section">
            <h2>Jogos confirmados hoje</h2>
            {!deHoje.length && <p>Nenhum jogo do SportConnect hoje.</p>}
            <ul className="sc-lines">
              {deHoje.map((j) => (
                <li key={j.id} className={styles.between}>
                  <span><Link to={`/minha-arena/reserva/${j.id}`}><strong>{j.titulo}</strong></Link><br />das {hora(j.inicio)} às {hora(j.fim)}</span>
                  <StatusBadge jogo={j} agora={agora} />
                </li>
              ))}
            </ul>
          </section>
        </div>
        <aside className="sc-panel sc-sticky sc-stack" aria-label="Resumo do dia">
          <h2>Resumo de hoje</h2>
          <div className={styles.wide}>
            <Values
              rows={[
                ['Reservados', String(hoje.filter((x) => x.estado === 'reservado').length)],
                ['Em pré-reserva', String(hoje.filter((x) => x.estado === 'prereservado').length)],
                ['Bloqueados', String(hoje.filter((x) => x.estado === 'bloqueado').length)],
                ['Ocupação', `${ocupacao(hoje).pct}%`],
                ['Receita pelo site', formatBRL(deHoje.reduce((t, j) => t + j.total, 0))],
              ]}
              total={proximo && ['Próximo repasse', formatBRL(proximo.total)]}
            />
          </div>
          <p className="sc-muted">{proximo ? `Previsto para ${diaCurto(proximo.data)}, pelos jogos confirmados.` : 'Nenhum repasse programado.'}</p>
          <Button full to="/minha-arena/agenda">Ver agenda</Button>
        </aside>
      </div>
    </>
  )
}
