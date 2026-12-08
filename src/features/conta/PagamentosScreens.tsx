import { useState } from 'react'
import { useParams } from 'react-router-dom'
import type { Cota } from '../../data/types'
import { useStore } from '../../state/context'
import { chavePixValida } from '../../lib/card'
import { copyText } from '../../lib/copy'
import { dataCompleta, hora, periodo } from '../../lib/dates'
import { formatBRL } from '../../lib/money'
import { pagamentosDe, reembolsoConcluido } from '../../lib/pagamentos'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import Button from '../../design-system/Button/Button'
import { Actions, Empty, Field, Notice, RowLink, Values } from '../../design-system/ui/ui'

const situacao = (c: Cota, agora: number) =>
  !c.reembolso ? '' : c.reembolso.falhou ? ', reembolso parado' : reembolsoConcluido(c, agora) ? ', reembolsado' : ', reembolso em andamento'

export function PagamentosScreen() {
  const { s, eu, agora } = useStore()
  const lista = pagamentosDe(s, eu?.id)
  return (
    <div className="sc-container sc-page">
      <ScreenHeader title="Pagamentos e reembolsos" back="/perfil" />
      {!lista.length && <Empty title="Nenhum pagamento por aqui">Quando você pagar uma cota, o comprovante fica guardado aqui.</Empty>}
      <div style={{ maxWidth: '48rem' }}>
        {lista.map(({ jogo, cota }) => (
          <RowLink
            key={cota.id} to={`/perfil/recibo/${jogo.id}/${cota.id}`} icon={cota.reembolso ? 'currency_exchange' : 'receipt_long'}
            title={`${formatBRL(cota.valor + cota.taxa)}, ${jogo.titulo}`} text={`${dataCompleta(cota.pagaEm!)}${situacao(cota, agora)}`}
          />
        ))}
      </div>
    </div>
  )
}

export function ReciboScreen() {
  const { jogoId, cotaId } = useParams()
  const { s, eu, agora, mudarJogo, avisar } = useStore()
  const [chave, setChave] = useState('')
  const [erro, setErro] = useState(false)
  const p = pagamentosDe(s, eu?.id).find((x) => x.jogo.id === jogoId && x.cota.id === cotaId)
  if (!p) return <div className="sc-container sc-page"><Empty title="Comprovante não encontrado" action={{ label: 'Ver pagamentos', to: '/perfil/pagamentos' }} /></div>
  const { jogo: j, cota: c } = p
  const total = formatBRL(c.valor + c.taxa)
  const transacao = `SC-${j.codigo}-${c.id.replace(/\W/g, '').slice(-6).toUpperCase()}`

  function enviarChave() {
    setErro(!chavePixValida(chave))
    if (!chavePixValida(chave)) return
    mudarJogo(j.id, (x) => ({ ...x, cotas: x.cotas.map((y) => (y.id === c.id ? { ...y, reembolso: { valor: y.reembolso!.valor, em: Date.now() } } : y)) }))
    avisar('Chave recebida. O reembolso foi pedido de novo.')
  }

  return (
    <div className="sc-container sc-page">
      <ScreenHeader title="Comprovante" back="/perfil/pagamentos" />
      <div className="sc-split">
        <div className="sc-panel sc-stack">
          <div>
            <h2>{j.titulo}</h2>
            <p className="sc-muted">{s.arenas.find((a) => a.id === j.arenaId)?.nome}</p>
            <p className="sc-muted">{periodo(j)}</p>
          </div>
          <div style={{ width: '100%' }}>
            <Values
              rows={[
                ['Pago em', `${dataCompleta(c.pagaEm!)} às ${hora(c.pagaEm!)}`], ['Forma', c.metodo === 'cartao' ? 'Cartão' : 'Pix'],
                ['Identificador', transacao], [c.complemento ? 'Valor a mais' : c.coberta ? 'Cota que você cobriu' : 'Cota', formatBRL(c.valor)], ['Taxa de conveniência', formatBRL(c.taxa)],
              ]}
              total={['Total', total]}
            />
          </div>
          <Button variant="outline" icon="content_copy" onClick={async () => (await copyText(`${j.titulo}: ${total}, pago em ${dataCompleta(c.pagaEm!)}. Identificador ${transacao}.`)) && avisar('Comprovante copiado.')}>Copiar comprovante</Button>
        </div>
        {c.reembolso && (
          <section className="sc-stack">
            <h2>Reembolso de {formatBRL(c.reembolso.valor)}</h2>
            {c.reembolso.falhou ? (
              <>
                <Notice tone="error" icon="error">A conta de origem não aceitou a devolução. Informe uma chave Pix para receber.</Notice>
                <Field label="Chave Pix" value={chave} onChange={(e) => setChave(e.target.value)} error={erro && 'Use CPF, CNPJ, e-mail, celular com +55 ou chave aleatória.'} />
                <Actions><Button onClick={enviarChave}>Enviar</Button></Actions>
              </>
            ) : reembolsoConcluido(c, agora) ? (
              <Notice tone="ok" icon="check_circle">Concluído. O valor voltou para {c.metodo === 'cartao' ? 'o mesmo cartão' : 'a mesma conta'}.</Notice>
            ) : (
              <Notice icon="hourglass_top">Pedido em {dataCompleta(c.reembolso.em)} às {hora(c.reembolso.em)}. {c.metodo === 'cartao' ? 'Pode aparecer em até 2 faturas.' : 'O dinheiro cai em até 1 dia útil.'}</Notice>
            )}
            <Button variant="text" to="/ajuda">Não recebeu? Veja a ajuda</Button>
          </section>
        )}
      </div>
    </div>
  )
}
