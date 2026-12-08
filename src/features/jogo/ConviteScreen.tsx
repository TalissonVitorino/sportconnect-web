import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { SPORTS } from '../../data/sports'
import { useStore } from '../../state/context'
import { periodo, quando } from '../../lib/dates'
import { formatBRL } from '../../lib/money'
import { cobranca, cotaBase, cotasDoJogo, pagas, REGRAS, TAXA } from '../../lib/rules'
import { rota, whatsapp } from '../../lib/share'
import SplitProgress from '../../design-system/SplitProgress/SplitProgress'
import Button from '../../design-system/Button/Button'
import Icon from '../../design-system/Icon'
import { Empty, Notice, Values } from '../../design-system/ui/ui'
import styles from './Convite.module.css'

/** Página que o convidado abre pelo link: dá para ler tudo sem ter conta. */
export default function ConviteScreen() {
  const { codigo } = useParams()
  const { s, eu, agora } = useStore()
  const [recusou, setRecusou] = useState(false)
  const j = s.jogos.find((x) => x.codigo === codigo?.toUpperCase() && x.status !== 'rascunho')
  const arena = s.arenas.find((a) => a.id === j?.arenaId)
  if (!j || !arena) {
    return <div className="sc-container sc-page"><Empty title="Link de convite inválido" action={{ label: 'Ir para o início', to: '/' }}>O link pode estar incompleto. Peça um novo para quem te convidou.</Empty></div>
  }
  const c = cobranca(j, eu?.id ?? 'visitante', agora)
  const nome = j.organizadorNome.split(' ')[0]
  const pagaram = cotasDoJogo(j).filter((x) => x.status === 'paga')

  return (
    <div className="sc-container sc-page">
      <div className="sc-split">
        <div>
          <p className={styles.by}>{j.organizadorId === eu?.id ? 'É assim que a galera vê o seu convite' : `${nome} te chamou pra jogar`}</p>
          <h1>{j.titulo}</h1>
          <div className={styles.facts}>
            <p className="sc-meta"><Icon name={SPORTS[j.esporte].icon} /> {SPORTS[j.esporte].nome}</p>
            <p className="sc-meta"><Icon name="schedule" /> {periodo(j)}</p>
            <p className="sc-meta"><Icon name="stadium" /> <span>{arena.nome}. <a href={rota(arena)} target="_blank" rel="noreferrer">Como chegar</a></span></p>
          </div>
          {j.obs && <p>{j.obs}</p>}
          <section className="sc-section">
            <h2>{pagas(j)} de {j.vagas} já pagaram</h2>
            <SplitProgress pagos={pagas(j)} total={j.vagas} />
            <p className={styles.names}>{pagaram.slice(0, 6).map((x) => x.nome!.split(' ')[0]).join(', ')}{pagaram.length > 6 && ` e mais ${pagaram.length - 6}`}</p>
          </section>
          <section className="sc-section">
            <h2>Se alguém não pagar</h2>
            <p>{REGRAS[j.regra]}.{j.regra === 'divide' && ' Só se você aceitar.'} Se você desistir antes de o jogo ser confirmado, recebe a cota de volta.</p>
          </section>
        </div>

        <aside className={`sc-panel sc-sticky sc-stack ${styles.first}`} aria-label="Sua cota">
          <div style={{ width: '100%' }}>
            <Values rows={[['Cota', formatBRL(cotaBase(j))], ['Taxa de conveniência', formatBRL(TAXA.pix)]]} total={['Total', formatBRL(cotaBase(j) + TAXA.pix)]} />
          </div>
          {typeof c !== 'string' && c.tipo === 'cota' ? (
            recusou ? (
              <>
                <p>Tudo certo. Quer avisar {nome}?</p>
                <Button full href={whatsapp(`Oi, ${nome}! Não vou conseguir ir no ${j.titulo} dessa vez.`)}>Avisar no WhatsApp</Button>
                <Button full variant="text" onClick={() => setRecusou(false)}>Mudei de ideia</Button>
              </>
            ) : (
              <>
                {j.prazoCotas && <p>Pague até {quando(j.prazoCotas, agora)} pra garantir sua vaga.</p>}
                <Button full variant="bright" to={`/pagar/${j.id}`}>Pagar e entrar</Button>
                <Button full variant="text" onClick={() => setRecusou(true)}>Não vou dessa vez</Button>
                {!eu && <p className="sc-muted">Você entra com seu celular. Leva menos de 1 minuto.</p>}
              </>
            )
          ) : (
            <>
              <Notice tone={c === 'ja_pagou' ? 'ok' : 'warn'}>
                {c === 'ja_pagou' || j.organizadorId === eu?.id ? 'Você já está no jogo.' : c === 'lotado' ? 'Todas as vagas já foram pagas. Nada foi cobrado de você.' : 'Esse jogo não recebe mais pagamentos.'}
              </Notice>
              <Button full to={`/jogo/${j.id}`}>Ver o jogo</Button>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
