import { useEffect, useEffectEvent, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { Metodo } from '../../data/types'
import { useStore } from '../../state/context'
import { bandeira, CARTAO_RECUSADO, cvvValido, numeroValido, validade } from '../../lib/card'
import { copyText } from '../../lib/copy'
import { MIN, periodo, relogio } from '../../lib/dates'
import { formatBRL } from '../../lib/money'
import { cobranca, minhaCota, pagar, TAXA, type ErroCobranca } from '../../lib/rules'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import Button from '../../design-system/Button/Button'
import Icon from '../../design-system/Icon'
import { Actions, Check, Empty, Field, Modal, Notice, Radio, Select, Values } from '../../design-system/ui/ui'
import QrPix from './QrPix'
import styles from './Pagar.module.css'

const ERROS: Record<ErroCobranca, [string, string]> = {
  ja_pagou: ['Sua cota já está paga', 'Encontramos seu pagamento. Não precisa pagar de novo.'],
  lotado: ['As vagas acabaram', 'Nada foi cobrado. Você pode entrar na lista de espera do jogo.'],
  encerrado: ['Esse jogo não recebe mais pagamentos', 'O prazo acabou ou o jogo foi cancelado. Nada foi cobrado.'],
}
const TITULO = { organizador: 'Sua cota', cota: 'Sua cota', vaga: 'Sua cota', complemento: 'Valor a mais', cobertura: 'O que falta do jogo' }
const digitos = (t: string, n: number) => t.replace(/\D/g, '').slice(0, n)

type Fase = 'escolher' | 'pix' | 'processando' | 'pago' | 'recusado' | 'expirado'

export default function PagarScreen() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const vaga = params.get('vaga')
  const navigate = useNavigate()
  const { s, eu, agora: relogioSite, mudar, mudarJogo } = useStore()
  const [fase, setFase] = useState<Fase>('escolher')
  const [metodo, setMetodo] = useState<Metodo>('pix')
  const [pago, setPago] = useState({ valor: 0, cotaId: '' })
  const [copiado, setCopiado] = useState(false)
  const [saindo, setSaindo] = useState(false)
  const [tempo, setTempo] = useState(0)
  const [cartao, setCartao] = useState({ salvo: s.cartoes[0]?.id ?? '', numero: '', validade: '', cvv: '', nome: '', salvar: false, erros: false })

  const j = s.jogos.find((x) => x.id === id)
  const c = j ? cobranca(j, eu!.id, relogioSite, vaga) : 'encerrado'

  const concluir = useEffectEvent(() => {
    if (!j || typeof c === 'string') return setFase('escolher')
    const agora = Date.now()
    const depois = pagar(j, eu!, metodo, agora, vaga)
    mudarJogo(j.id, (x) => pagar(x, eu!, metodo, agora, vaga))
    if (depois.status === 'confirmado' && c.tipo !== 'vaga') return navigate(`/confirmado/${j.id}`, { replace: true })
    setPago({ valor: c.valor + (c.semTaxa ? 0 : TAXA[metodo]), cotaId: minhaCota(depois, eu!.id)?.id ?? '' })
    setFase('pago')
  })

  // Pix de demonstração: o "banco" confirma sozinho em 12 segundos; o código vale 10 minutos.
  useEffect(() => {
    if (fase === 'processando') {
      const t = setTimeout(concluir, 1200)
      return () => clearTimeout(t)
    }
    if (fase !== 'pix') return
    const fim = Date.now() + 10 * MIN
    const relogioId = setInterval(() => {
      setTempo(fim - Date.now())
      if (Date.now() >= fim) setFase('expirado')
    }, 1000)
    const banco = setTimeout(() => setFase('processando'), 12_000)
    return () => {
      clearInterval(relogioId)
      clearTimeout(banco)
    }
  }, [fase])

  if (!j || (typeof c === 'string' && fase !== 'pago')) {
    const [titulo, texto] = ERROS[typeof c === 'string' ? c : 'encerrado']
    return (
      <div className="sc-container sc-page">
        <Empty title={titulo} action={{ label: j ? 'Ver o jogo' : 'Ver meus jogos', to: j ? `/jogo/${j.id}` : '/jogos' }}>{texto}</Empty>
      </div>
    )
  }

  if (fase === 'pago') {
    return (
      <div className="sc-container sc-page sc-stack">
        <Icon name="check_circle" size={72} fill style={{ color: 'var(--sc-primary)' }} />
        <h1>Pagamento recebido!</h1>
        <p>Você pagou {formatBRL(pago.valor)}. {j.status === 'confirmado' ? 'Sua vaga está garantida.' : 'Agora falta o resto da galera.'}</p>
        <Actions>
          {j.status !== 'confirmado' && <Button to={`/jogo/${j.id}/convidar`} icon="person_add">Chamar a galera</Button>}
          <Button variant="outline" to={`/jogo/${j.id}`}>Ver o jogo</Button>
          {pago.cotaId && <Button variant="text" to={`/perfil/recibo/${j.id}/${pago.cotaId}`}>Ver comprovante</Button>}
        </Actions>
      </div>
    )
  }

  const cob = c as Exclude<typeof c, string>
  const taxa = cob.semTaxa ? 0 : TAXA[metodo]
  const total = formatBRL(cob.valor + taxa)
  const codigo = `00020126580014br.gov.bcb.pix0136demonstracao-${j.codigo}5204000053039865802BR6009SAO PAULO6304DEMO`
  const salvo = s.cartoes.find((x) => x.id === cartao.salvo)
  const val = validade(cartao.validade, relogioSite)
  const ok = !!salvo || (numeroValido(cartao.numero) && val === 'ok' && cvvValido(cartao.cvv, cartao.numero) && cartao.nome.trim().length >= 3)
  const erro = (ruim: boolean, texto: string) => cartao.erros && ruim && texto

  function pagarComCartao() {
    if (!ok) return setCartao({ ...cartao, erros: true })
    if (!salvo && cartao.numero === CARTAO_RECUSADO) return setFase('recusado')
    if (!salvo && cartao.salvar) {
      const novo = { id: `c-${Date.now()}`, bandeira: bandeira(cartao.numero), final: cartao.numero.slice(-4), validade: `${cartao.validade.slice(0, 2)}/${cartao.validade.slice(2)}` }
      mudar((x) => ({ ...x, cartoes: [...x.cartoes.filter((y) => y.final !== novo.final || y.bandeira !== novo.bandeira), novo] }))
    }
    setFase('processando')
  }

  return (
    <div className="sc-container sc-page">
      <ScreenHeader title="Pagamento" onBack={() => (fase === 'pix' ? setSaindo(true) : navigate(`/jogo/${j.id}`))} />
      <div className="sc-split">
        <div className="sc-form">
          {fase === 'escolher' && (
            <>
              <fieldset className={styles.options}>
                <legend>Como você quer pagar?</legend>
                <Radio name="metodo" title="Pix" checked={metodo === 'pix'} onChange={() => setMetodo('pix')}>Aprovação na hora{cob.semTaxa ? '' : `, ${formatBRL(TAXA.pix)} de taxa`}</Radio>
                <Radio name="metodo" title="Cartão de crédito" checked={metodo === 'cartao'} onChange={() => setMetodo('cartao')}>{cob.semTaxa ? 'Sem taxa' : `${formatBRL(TAXA.cartao)} de taxa`}</Radio>
              </fieldset>

              {metodo === 'cartao' && (
                <>
                  <Notice>Este site é uma demonstração: não use um cartão de verdade. Para testar, use 4111 1111 1111 1111 (aprovado) ou 4000 0000 0000 0002 (recusado).</Notice>
                  {s.cartoes.length > 0 && <Select label="Cartão" value={cartao.salvo} onChange={(x) => setCartao({ ...cartao, salvo: x })} options={[...s.cartoes.map((x): [string, string] => [x.id, `${x.bandeira} final ${x.final}`]), ['', 'Outro cartão']]} />}
                  {!salvo && (
                    <>
                      <Field label="Número do cartão" inputMode="numeric" autoComplete="off" value={cartao.numero.replace(/(\d{4})(?=\d)/g, '$1 ')} onChange={(e) => setCartao({ ...cartao, numero: digitos(e.target.value, 19) })} error={erro(!numeroValido(cartao.numero), 'Confira o número do cartão.')} hint={cartao.numero.length > 3 ? bandeira(cartao.numero) : undefined} />
                      <div className="sc-cols">
                        <Field label="Validade (MM/AA)" inputMode="numeric" autoComplete="off" value={cartao.validade.replace(/(\d{2})(?=\d)/, '$1/')} onChange={(e) => setCartao({ ...cartao, validade: digitos(e.target.value, 4) })} error={erro(val !== 'ok', val === 'vencida' ? 'Esse cartão está vencido.' : 'Use mês e ano, por exemplo 08/29.')} />
                        <Field label="Código de segurança" inputMode="numeric" autoComplete="off" value={cartao.cvv} onChange={(e) => setCartao({ ...cartao, cvv: digitos(e.target.value, 4) })} error={erro(!cvvValido(cartao.cvv, cartao.numero), 'São 3 ou 4 números.')} />
                      </div>
                      <Field label="Nome impresso no cartão" autoComplete="off" value={cartao.nome} onChange={(e) => setCartao({ ...cartao, nome: e.target.value })} error={erro(cartao.nome.trim().length < 3, 'Escreva o nome como está no cartão.')} />
                      <Check checked={cartao.salvar} onChange={(x) => setCartao({ ...cartao, salvar: x })} hint="Guardamos só a bandeira, os 4 últimos números e a validade.">Salvar cartão para os próximos jogos</Check>
                    </>
                  )}
                </>
              )}
              <Actions><Button variant="bright" onClick={() => (metodo === 'pix' ? setFase('pix') : pagarComCartao())}>Pagar {total}</Button></Actions>
            </>
          )}

          {fase === 'pix' && (
            <div className={styles.pix}>
              <h2>Aguardando seu Pix</h2>
              <div className={styles.qr}><QrPix /></div>
              <div className={styles.side}>
                <ol>
                  <li>Abra o app do seu banco</li>
                  <li>Escolha Pix copia e cola</li>
                  <li>Cole o código e confirme</li>
                </ol>
                <code>{codigo}</code>
                <Button icon={copiado ? 'check' : 'content_copy'} onClick={async () => setCopiado(await copyText(codigo))}>{copiado ? 'Código copiado' : 'Copiar código Pix'}</Button>
                <p>O código vale por <strong>{relogio(tempo || 10 * MIN)}</strong></p>
                <p className="sc-muted">Demonstração: o pagamento confirma sozinho em alguns segundos.</p>
                <Actions>
                  <Button variant="outline" onClick={() => setFase('processando')}>Já paguei</Button>
                  <Button variant="text" onClick={() => { setMetodo('cartao'); setFase('escolher') }}>Pagar com cartão</Button>
                </Actions>
              </div>
            </div>
          )}

          {fase === 'processando' && <p role="status" className={styles.wait}><span /> Confirmando com o banco…</p>}
          {fase === 'recusado' && (
            <>
              <Notice tone="error" icon="credit_card_off"><strong>O pagamento não foi aprovado.</strong> O banco recusou o cartão. Nada foi cobrado.</Notice>
              <Actions>
                <Button onClick={() => { setMetodo('pix'); setFase('pix') }}>Pagar com Pix</Button>
                <Button variant="outline" onClick={() => setFase('escolher')}>Usar outro cartão</Button>
              </Actions>
            </>
          )}
          {fase === 'expirado' && (
            <>
              <Notice tone="warn" icon="timer_off"><strong>O código Pix expirou.</strong> Nenhum valor foi cobrado.</Notice>
              <Actions><Button onClick={() => setFase('pix')}>Gerar novo código</Button></Actions>
            </>
          )}
        </div>

        <aside className="sc-panel sc-sticky sc-stack" aria-label="Resumo do pagamento">
          <div>
            <h2>{j.titulo}</h2>
            <p className="sc-muted">{s.arenas.find((a) => a.id === j.arenaId)?.nome}</p>
            <p className="sc-muted">{periodo(j)}</p>
          </div>
          <div style={{ width: '100%' }}>
            <Values rows={[[TITULO[cob.tipo], formatBRL(cob.valor)], ['Taxa de conveniência', cob.semTaxa ? 'Grátis' : formatBRL(taxa)]]} total={['Total', total]} />
          </div>
        </aside>
      </div>

      {saindo && (
        <Modal title="Já fez o Pix?" onClose={() => setSaindo(false)}>
          <p>Se você já pagou, não pague de novo. Espere a confirmação nesta página.</p>
          <Actions>
            <Button variant="outline" onClick={() => navigate(`/jogo/${j.id}`)}>Sair</Button>
            <Button onClick={() => setSaindo(false)}>Continuar aqui</Button>
          </Actions>
        </Modal>
      )}
    </div>
  )
}
