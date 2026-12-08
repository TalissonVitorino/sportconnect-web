import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useStore } from '../../state/context'
import { quando } from '../../lib/dates'
import { formatBRL } from '../../lib/money'
import { cobranca, minhaCota, pendentes } from '../../lib/rules'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import Button from '../../design-system/Button/Button'
import { Actions, Empty, Notice } from '../../design-system/ui/ui'

export default function ResolverScreen() {
  const { id } = useParams()
  const { s, eu, agora } = useStore()
  const [recusou, setRecusou] = useState(false)
  const j = s.jogos.find((x) => x.id === id)
  const c = j && eu ? cobranca(j, eu.id, agora) : 'encerrado'
  if (!j?.resolvendo) {
    return <div className="sc-container sc-page"><Empty title="Não há nada para resolver neste jogo" action={{ label: 'Ver o jogo', to: j ? `/jogo/${j.id}` : '/jogos' }} /></div>
  }

  const extras = j.cotas.filter((x) => x.complemento)
  const prazo = quando(j.prazoHold!, agora)
  const faltaram = j.cotas.filter((x) => x.status === 'expirada').length || pendentes(j).length

  return (
    <div className="sc-container sc-page">
      <ScreenHeader title={typeof c !== 'string' && c.tipo === 'complemento' ? `Topa pagar ${formatBRL(c.valor)} a mais?` : 'O prazo acabou'} back={`/jogo/${j.id}`} />
      <div className="sc-form">
        <p>{faltaram === 1 ? 'Faltou 1 cota' : `Faltaram ${faltaram} cotas`} no {j.titulo}.</p>
        {extras.length > 0 && <p>{extras.filter((x) => x.status === 'paga').length} de {extras.length} pessoas já aceitaram dividir o que falta.</p>}

        {recusou ? (
          <Notice>Você não aceitou. Se o jogo não acontecer, sua cota volta inteira depois de {prazo}.</Notice>
        ) : typeof c !== 'string' ? (
          <>
            {c.tipo === 'complemento' ? (
              <p>Se você aceitar, sua parte fica {formatBRL(c.valor + (minhaCota(j, eu?.id)?.valor ?? 0))} no total. Responda até {prazo}.</p>
            ) : (
              <p>Se você não pagar até {prazo}, o jogo é cancelado e todo mundo recebe o dinheiro de volta.</p>
            )}
            <Actions>
              <Button variant="bright" to={`/pagar/${j.id}`}>{c.tipo === 'complemento' ? `Aceitar e pagar ${formatBRL(c.valor)}` : `Pagar ${formatBRL(c.valor)} e confirmar`}</Button>
              {c.tipo === 'complemento' && <Button variant="outline" onClick={() => setRecusou(true)}>Não aceito</Button>}
            </Actions>
          </>
        ) : (
          <Notice>Sua parte está feita. Agora falta a resposta dos outros, até {prazo}.</Notice>
        )}
      </div>
    </div>
  )
}
