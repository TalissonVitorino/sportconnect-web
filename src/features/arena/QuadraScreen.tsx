import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { SPORTS } from '../../data/sports'
import { useStore } from '../../state/context'
import { slotsDoDia } from '../../lib/agenda'
import { deIso, diaRelativo, hora, inicioDoDia, iso, quando, somaDias } from '../../lib/dates'
import { formatBRL } from '../../lib/money'
import { regraViavel } from '../../lib/rules'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import Button from '../../design-system/Button/Button'
import { Chips, Empty, Notice, Values } from '../../design-system/ui/ui'
import styles from './Arena.module.css'

const LABEL = { livre: 'Livre', reservado: 'Ocupado', bloqueado: 'Ocupado', prereservado: 'Pré-reservado' }

export default function QuadraScreen() {
  const { id } = useParams()
  const { s, agora } = useStore()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const [escolhido, setEscolhido] = useState('')
  const q = s.quadras.find((x) => x.id === id)
  const arena = s.arenas.find((a) => a.id === q?.arenaId)

  if (!q || !arena) {
    return <div className="sc-container sc-page"><Empty title="Quadra não encontrada" action={{ label: 'Buscar quadra', to: '/buscar' }} /></div>
  }

  const dias = Array.from({ length: 7 }, (_, i) => somaDias(inicioDoDia(agora), i))
  const dia = deIso(params.get('dia'), agora)
  const futuros = (d: number) => slotsDoDia(s, q, d).filter((x) => x.inicio > agora)
  const slots = futuros(dia)
  const slot = slots.find((x) => x.id === escolhido && x.estado === 'livre')
  const vagas = SPORTS[q.esportes[0].id].padrao
  const integral = slot && !regraViavel(agora, slot.inicio, 'cancela', undefined, arena.holdHoras)
  const proximoLivre = dias.find((d) => d > dia && futuros(d).some((x) => x.estado === 'livre'))
  const irPara = (d: string) => { setEscolhido(''); setParams({ dia: d }, { replace: true }) }

  return (
    <div className="sc-container sc-page">
      <ScreenHeader title="Escolha o horário" back={`/arena/${arena.id}`}>
        <p className={styles.rating}>{arena.nome}, {q.nome}</p>
      </ScreenHeader>
      <div className="sc-split">
        <div>
          <Chips label="Dia" value={iso(dia)} onChange={irPara} options={dias.map((d) => ({ id: iso(d), nome: diaRelativo(d, agora) }))} />
          {slots.some((x) => x.estado === 'livre') ? (
            <div className={styles.slots}>
              {slots.map((x) => {
                const prazo = s.jogos.find((j) => j.id === x.jogoId)?.prazoHold
                return (
                  <button key={x.id} type="button" disabled={x.estado !== 'livre'} aria-pressed={x.id === escolhido} className={styles[x.estado]} onClick={() => setEscolhido(x.id === escolhido ? '' : x.id)}>
                    <strong>{hora(x.inicio)}</strong>
                    <span>{x.estado === 'livre' ? formatBRL(x.preco) : LABEL[x.estado]}</span>
                    {x.estado === 'prereservado' && prazo && <span>Pode liberar {quando(prazo, agora)}</span>}
                  </button>
                )
              })}
            </div>
          ) : (
            <Empty title="Nenhum horário livre neste dia" action={proximoLivre ? { label: `Ver ${diaRelativo(proximoLivre, agora)}`, onClick: () => irPara(iso(proximoLivre)) } : undefined}>Tente outro dia.</Empty>
          )}
        </div>
        <aside className="sc-panel sc-sticky sc-stack" aria-label="Resumo">
          {slot ? (
            <>
              <h2>{diaRelativo(slot.inicio, agora)}, das {hora(slot.inicio)} às {hora(slot.fim)}</h2>
              <div style={{ width: '100%' }}>
                <Values rows={[['Por pessoa', `${formatBRL(Math.floor(slot.preco / vagas))} com ${vagas} vagas`]]} total={['Quadra', formatBRL(slot.preco)]} />
              </div>
              {integral
                ? <Notice tone="warn">Está em cima da hora para dividir o valor. Neste horário, você paga a quadra inteira.</Notice>
                : <p className="sc-muted">Seguramos este horário por até {arena.holdHoras}h enquanto a galera paga.</p>}
              <Button full onClick={() => navigate(`/criar?slot=${slot.id}`)}>Reservar este horário</Button>
            </>
          ) : (
            <p>Escolha um horário livre para ver o valor por pessoa.</p>
          )}
        </aside>
      </div>
    </div>
  )
}
