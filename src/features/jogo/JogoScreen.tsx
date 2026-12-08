import { useState } from 'react'
import { useParams } from 'react-router-dom'
import type { Cota, Jogo } from '../../data/types'
import { ATLETAS } from '../../data/seed'
import { SPORTS } from '../../data/sports'
import { useStore } from '../../state/context'
import { falta, HORA, hora, periodo, quando } from '../../lib/dates'
import { formatBRL } from '../../lib/money'
import {
  cobranca, cotaBase, cotasDoJogo, encerrar, minhaCota, pagar, pagas, participa, passarTempo, pendentes,
  podeCancelar, podeEntrarNaFila, podeSair, podeTrocarVaga, REGRAS, sair, somar, statusDe,
} from '../../lib/rules'
import { baixarAgenda, mensagemConvite, mensagemLembrete, rota, whatsapp } from '../../lib/share'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import StatusBadge from '../../design-system/StatusBadge/StatusBadge'
import SplitProgress from '../../design-system/SplitProgress/SplitProgress'
import Button from '../../design-system/Button/Button'
import Icon from '../../design-system/Icon'
import { Actions, Avatar, Empty, Field, Modal, Notice } from '../../design-system/ui/ui'
import Avaliacao from './Avaliacao'
import styles from './Jogo.module.css'

/** Demonstração: faz o resto da galera pagar. */
function galeraPaga(j: Jogo, euId: string | undefined, agora: number): Jogo {
  const faltam = pendentes(j).filter((c) => !c.complemento || c.pessoaId !== euId)
  const livres = ATLETAS.filter((a) => !participa(j, a.id))
  return faltam.reduce((jogo, c, i) => pagar(jogo, c.complemento ? { id: c.pessoaId!, nome: c.nome! } : livres[i] ?? { id: `convidado-${i}`, nome: `Convidado ${i + 1}` }, 'pix', agora), j)
}

function Situacao({ c }: { c: Cota }) {
  const ok = c.status === 'paga'
  return (
    <span className={ok ? styles.pago : styles.pend}>
      <Icon name={ok ? 'check_circle' : 'hourglass_top'} size={22} fill={ok} />
      {c.coberta ? 'Coberta' : ok ? `Pagou às ${hora(c.pagaEm!)}` : 'Falta pagar'}
    </span>
  )
}

export default function JogoScreen() {
  const { id } = useParams()
  const { s, eu, agora, mudar, mudarJogo, avisar } = useStore()
  const [janela, setJanela] = useState<'cancelar' | 'sair' | 'avaliar' | null>(null)
  const [motivo, setMotivo] = useState('')
  const j = s.jogos.find((x) => x.id === id)
  const arena = s.arenas.find((a) => a.id === j?.arenaId)

  if (!j || !arena) {
    return <div className="sc-container sc-page"><Empty title="Jogo não encontrado" action={{ label: 'Ver meus jogos', to: '/jogos' }}>O link pode estar incompleto.</Empty></div>
  }

  const status = statusDe(j, agora)
  const dono = j.organizadorId === eu?.id
  const minha = minhaCota(j, eu?.id)
  const devo = cobranca(j, eu?.id ?? '', agora)
  const coletando = status === 'aguardando' && !j.resolvendo
  const vivo = status === 'aguardando' || status === 'confirmado'
  const naFila = j.fila.findIndex((p) => p.id === eu?.id)
  const oferecida = naFila >= 0 && j.cotas.find((c) => c.oferecida && c.pessoaId !== eu?.id)
  const avaliar = status === 'concluido' && participa(j, eu?.id) && !s.avaliados.includes(j.id)
  const cotas = cotasDoJogo(j).filter((c) => c.status === 'paga' || (vivo && c.status === 'pendente')).sort((a, b) => +(b.status === 'paga') - +(a.status === 'paga'))
  const lembrete = j.prazoCotas ? whatsapp(mensagemLembrete(j, agora)) : ''

  return (
    <div className="sc-container sc-page">
      <ScreenHeader title={j.titulo} back="/jogos" />
      <div className="sc-split">
        <section>
          {status === 'confirmado' && (
            <Notice tone="ok" icon="check_circle"><strong>Fechou!</strong> A quadra está garantida para {periodo(j)}.</Notice>
          )}
          {j.status === 'expirado' && <Notice tone="warn" icon="timer_off">O prazo acabou sem todas as cotas pagas. Quem pagou recebe o dinheiro de volta.</Notice>}
          {j.status === 'cancelado' && <Notice tone="error" icon="cancel">Jogo cancelado{j.motivo ? `: ${j.motivo}` : ''}. Quem pagou recebe o dinheiro de volta.</Notice>}
          {j.resolvendo && <Notice tone="warn" icon="priority_high">O prazo das cotas acabou. {REGRAS[j.regra]}.</Notice>}
          {j.obs && <p className={styles.obs}>{j.obs}</p>}

          {cotas.length > 0 && (
            <>
              <h2 className={styles.heading}>Quem está no jogo</h2>
              <ul className="sc-lines">
                {cotas.map((c) => (
                  <li key={c.id} className={styles.row}>
                    {c.status === 'paga' ? <Avatar nome={c.nome!} foto={c.pessoaId === eu?.id ? eu?.foto : undefined} /> : <span className={styles.vaga}><Icon name="person_add" /></span>}
                    <span className={styles.nome}>
                      {c.status === 'pendente' ? 'Vaga aberta' : c.pessoaId === eu?.id ? 'Você' : c.nome}
                      {c.organizador && <span className="sc-muted">Organiza o jogo</span>}
                      {c.oferecida && <span className="sc-muted">Está passando a vaga</span>}
                    </span>
                    <Situacao c={c} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <aside className={`sc-panel sc-sticky ${styles.summary}`} aria-label="Resumo do jogo">
          <StatusBadge jogo={j} agora={agora} />
          <p className="sc-meta"><Icon name={SPORTS[j.esporte].icon} /> {SPORTS[j.esporte].nome}</p>
          <p className="sc-meta"><Icon name="schedule" /> {periodo(j)}</p>
          <p className="sc-meta"><Icon name="stadium" /> <span>{arena.nome}, {s.quadras.find((q) => q.id === j.quadraId)?.nome}. <a href={rota(arena)} target="_blank" rel="noreferrer">Como chegar</a></span></p>

          {vivo && (
            <div>
              <p className={styles.score}><span className="sc-num">{pagas(j)}</span> de <span className="sc-num">{j.vagas}</span> cotas pagas</p>
              <SplitProgress pagos={pagas(j)} total={j.vagas} />
              <p className={styles.under}>{formatBRL(cotaBase(j))} por pessoa</p>
            </div>
          )}
          {status === 'aguardando' && (
            <p className={styles.prazo}>
              <strong>Faltam {falta((j.resolvendo ? j.prazoHold! : j.prazoCotas!) - agora)}</strong>
              <span>para {j.resolvendo ? 'resolver' : 'todo mundo pagar'}, até {quando(j.resolvendo ? j.prazoHold! : j.prazoCotas!, agora)}</span>
              {dono && coletando && j.regra === 'cobre' && <span>Se ninguém mais pagar, você cobre {formatBRL(somar(pendentes(j)))}.</span>}
            </p>
          )}

          <div className={styles.actions}>
            {j.resolvendo && typeof devo !== 'string' && <Button variant="bright" full to={`/jogo/${j.id}/resolver`}>Ver o que falta</Button>}
            {!j.resolvendo && typeof devo !== 'string' && (dono || !participa(j, eu?.id)) && <Button variant="bright" full to={`/pagar/${j.id}`}>{dono ? 'Pagar e pré-reservar' : 'Pagar e entrar'}</Button>}
            {oferecida && <Button variant="bright" full to={`/pagar/${j.id}?vaga=${oferecida.id}`}>Abriu uma vaga: pagar e entrar</Button>}
            {coletando && dono && <Button full href={lembrete} icon="notifications_active">Lembrar quem falta</Button>}
            {coletando && participa(j, eu?.id) && <Button variant={dono ? 'outline' : 'primary'} full {...(dono ? { to: `/jogo/${j.id}/convidar` } : { href: whatsapp(mensagemConvite(j, arena, agora)) })} icon="person_add">Convidar mais gente</Button>}
            {status === 'confirmado' && participa(j, eu?.id) && <Button full icon="calendar_add_on" onClick={() => baixarAgenda(j, arena)}>Adicionar à agenda</Button>}
            {avaliar && <Button variant="bright" full icon="star" onClick={() => setJanela('avaliar')}>Avaliar o jogo</Button>}
            {minha && <Button variant="text" full to={`/perfil/recibo/${j.id}/${minha.id}`}>Ver comprovante</Button>}

            {eu && podeEntrarNaFila(j, eu.id, agora) && (
              <>
                <p>O jogo está lotado. Se alguém sair, a vaga aparece aqui.</p>
                <Button full onClick={() => { mudarJogo(j.id, (x) => ({ ...x, fila: [...x.fila, { id: eu.id, nome: eu.nome }] })); avisar('Você entrou na lista de espera.') }}>Entrar na lista de espera</Button>
              </>
            )}
            {naFila >= 0 && (
              <>
                <p>Sua posição na fila: {naFila + 1}º</p>
                <Button variant="outline" full onClick={() => mudarJogo(j.id, (x) => ({ ...x, fila: x.fila.filter((p) => p.id !== eu?.id) }))}>Sair da lista de espera</Button>
              </>
            )}
            {minha && !dono && podeTrocarVaga(j, agora) && (
              <>
                <p>{minha.oferecida ? 'Sua vaga está oferecida à lista de espera. Quando alguém pagar, você recebe a cota de volta.' : 'Não vai poder ir? Alguém da lista de espera pode ficar com a sua vaga.'}</p>
                <Button variant="outline" full onClick={() => mudarJogo(j.id, (x) => ({ ...x, cotas: x.cotas.map((c) => (c.id === minha.id ? { ...c, oferecida: !c.oferecida } : c)) }))}>{minha.oferecida ? 'Cancelar oferta' : 'Passar minha vaga'}</Button>
              </>
            )}
            {podeSair(j, eu?.id) && <Button variant="danger" full onClick={() => setJanela('sair')}>Sair do jogo</Button>}
            {dono && (podeCancelar(j, agora, arena.cancelHoras)
              ? <Button variant="danger" full onClick={() => setJanela('cancelar')}>Cancelar jogo</Button>
              : status === 'confirmado' && <p className="sc-muted">Faltam menos de {arena.cancelHoras}h para o jogo. Para cancelar, fale com a arena.</p>)}
          </div>

          {status === 'aguardando' && (
            <details className={styles.demo}>
              <summary>Demonstração</summary>
              <p>Use para apresentar o site sem esperar pessoas de verdade.</p>
              <Button variant="text" onClick={() => mudarJogo(j.id, (x) => galeraPaga(x, eu?.id, Date.now()))}>Simular pagamento da galera</Button>
              {coletando && <Button variant="text" onClick={() => mudarJogo(j.id, (x) => passarTempo({ ...x, prazoCotas: Date.now(), prazoHold: Date.now() + HORA / 2 }, Date.now()))}>Simular fim do prazo</Button>}
            </details>
          )}
        </aside>
      </div>

      {janela === 'cancelar' && (
        <Modal title="Cancelar o jogo?" onClose={() => setJanela(null)}>
          <p>Todo mundo que pagou recebe o dinheiro de volta e o horário é liberado. Isso não pode ser desfeito.</p>
          <Field label="Motivo (a galera vai ver)" maxLength={80} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
          <Actions>
            <Button variant="outline" onClick={() => setJanela(null)}>Manter jogo</Button>
            <Button variant="danger" onClick={() => { mudarJogo(j.id, (x) => encerrar(x, 'cancelado', Date.now(), motivo.trim() || undefined)); setJanela(null); avisar('Jogo cancelado. Os reembolsos já foram pedidos.') }}>Cancelar jogo</Button>
          </Actions>
        </Modal>
      )}
      {janela === 'sair' && minha && (
        <Modal title="Sair do jogo?" onClose={() => setJanela(null)}>
          <p>Sua vaga fica aberta para outra pessoa. Você recebe {formatBRL(minha.valor)} de volta. A taxa de conveniência não é devolvida.</p>
          <Actions>
            <Button variant="outline" onClick={() => setJanela(null)}>Continuar no jogo</Button>
            <Button variant="danger" onClick={() => { mudarJogo(j.id, (x) => sair(x, eu!.id, Date.now())); setJanela(null); avisar('Você saiu do jogo. O reembolso já foi pedido.') }}>Sair do jogo</Button>
          </Actions>
        </Modal>
      )}
      {janela === 'avaliar' && (
        <Avaliacao
          pessoas={cotas.filter((c) => c.pessoaId !== eu?.id).map((c) => c.nome!)}
          onClose={() => setJanela(null)}
          onEnviar={() => { mudar((x) => ({ ...x, avaliados: [...x.avaliados, j.id] })); setJanela(null); avisar('Valeu! Sua avaliação foi enviada.') }}
        />
      )}
    </div>
  )
}
