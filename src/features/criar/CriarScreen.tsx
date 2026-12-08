import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import type { Jogo, Metodo, Regra, SportId } from '../../data/types'
import { SPORTS } from '../../data/sports'
import { useStore } from '../../state/context'
import { acharSlot } from '../../lib/agenda'
import { HORA, periodo, quando } from '../../lib/dates'
import { formatBRL, splitCost } from '../../lib/money'
import { COTA_MINIMA, novasCotas, prazos, regraViavel, REGRAS, TAXA } from '../../lib/rules'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import Button from '../../design-system/Button/Button'
import { Actions, Check, Chips, Empty, Field, Modal, Notice, Radio, Stepper, Values } from '../../design-system/ui/ui'
import styles from './Criar.module.css'

const PASSOS = ['Jogo', 'Vagas e valor', 'Se alguém não pagar', 'Conferir']

export default function CriarScreen() {
  const { s, eu, agora, mudar } = useStore()
  const [params] = useSearchParams()
  const local = useLocation()
  const navigate = useNavigate()
  const achado = acharSlot(s, params.get('slot'))

  const [passo, setPasso] = useState(0)
  const [esporte, setEsporte] = useState<SportId | undefined>()
  const [nome, setNome] = useState('')
  const [vagasEscolhidas, setVagas] = useState<number>()
  const [regraEscolhida, setRegra] = useState<Regra>('cobre')
  const [garantiaEscolhida, setGarantia] = useState<Metodo>('cartao')
  const [teto, setTeto] = useState(50)
  const [aberto, setAberto] = useState(false)
  const [saindo, setSaindo] = useState(false)

  if (!achado) {
    return (
      <div className="sc-container sc-page">
        <h1>Criar jogo</h1>
        <Empty title="Primeiro, escolha a quadra e o horário" action={{ label: 'Buscar quadra', to: '/buscar' }}>Depois você define as vagas e divide o valor.</Empty>
      </div>
    )
  }
  const { slot, quadra, arena } = achado
  if (slot.estado !== 'livre' || slot.inicio <= agora) {
    return (
      <div className="sc-container sc-page">
        <h1>Criar jogo</h1>
        <Empty title="Esse horário não está mais livre" action={{ label: 'Ver outros horários', to: `/quadra/${quadra.id}` }}>Escolha outro horário para continuar.</Empty>
      </div>
    )
  }
  if (!eu) return <Navigate to={`/entrar?voltar=${encodeURIComponent(local.pathname + local.search)}`} replace />

  const opcao = quadra.esportes.find((e) => e.id === esporte) ?? quadra.esportes[0]
  const sport = SPORTS[opcao.id]
  const max = Math.min(sport.max, opcao.cap)
  const min = Math.min(sport.min, max)
  const vagas = Math.min(max, Math.max(min, vagasEscolhidas ?? sport.padrao))
  const { cotaBaseCents: base, cotaOrganizadorCents: minha } = splitCost(slot.preco, vagas)

  const viavel = (r: Regra, g?: Metodo) => regraViavel(agora, slot.inicio, r, g, arena.holdHoras)
  const pode: Record<Regra, boolean> = { cobre: viavel('cobre', 'cartao'), cancela: viavel('cancela'), divide: viavel('divide') }
  const integral = !pode.cobre && !pode.cancela
  const regra = pode[regraEscolhida] ? regraEscolhida : 'cobre'
  const garantia: Metodo | undefined = regra !== 'cobre' ? undefined : viavel('cobre', garantiaEscolhida) ? garantiaEscolhida : 'cartao'
  const prazo = prazos(agora, slot.inicio, regra, garantia, arena.holdHoras)
  const faltando2 = base * 2
  const pagaAgora = (integral ? slot.preco : minha) + TAXA.pix

  function criar() {
    const id = `novo-${Date.now()}`
    const jogo: Jogo = {
      id, codigo: Math.random().toString(36).slice(2, 8).toUpperCase(), titulo: nome.trim() || `${sport.nome} de ${eu!.nome.split(' ')[0]}`,
      organizadorId: eu!.id, organizadorNome: eu!.nome, esporte: sport.id, arenaId: arena.id, quadraId: quadra.id, slotId: slot.id,
      inicio: slot.inicio, fim: slot.fim, vagas, total: slot.preco, regra, garantia, teto, integral, aberto: aberto && !integral,
      status: 'rascunho', holdHoras: arena.holdHoras, cotas: novasCotas(id, slot.preco, vagas), fila: [], criadoEm: Date.now(),
    }
    mudar((x) => ({ ...x, jogos: [jogo, ...x.jogos] }))
    navigate(`/pagar/${id}?novo=1`, { replace: true })
  }

  // Perto do jogo não existe regra para escolher: o organizador paga tudo.
  const proximo = passo === 1 && integral ? 3 : passo + 1
  const anterior = passo === 3 && integral ? 1 : passo - 1

  return (
    <div className="sc-container sc-page">
      <ScreenHeader title="Criar jogo" onBack={() => (passo ? setPasso(anterior) : nome ? setSaindo(true) : navigate(`/quadra/${quadra.id}`))} />
      <ol className={styles.steps}>
        {PASSOS.map((p, i) => (
          <li key={p} aria-current={i === passo ? 'step' : undefined} data-done={i < passo || undefined}>
            <span>{i + 1}</span> {p}
          </li>
        ))}
      </ol>

      <div className="sc-split">
        <div className="sc-form">
          {passo === 0 && (
            <>
              <div>
                <h2 className={styles.label}>Qual esporte?</h2>
                <Chips label="Esporte" value={sport.id} onChange={(x) => { setEsporte(x); setVagas(undefined) }} options={quadra.esportes.map((e) => SPORTS[e.id])} />
              </div>
              <Field label="Nome do jogo (opcional)" placeholder="Ex.: Futebol da firma" maxLength={40} value={nome} onChange={(e) => setNome(e.target.value)} />
            </>
          )}

          {passo === 1 && (
            <>
              <div>
                <h2 className={styles.label}>Quantas pessoas vão jogar?</h2>
                <Stepper label="Vagas" value={vagas} min={min} max={max} onChange={setVagas} />
                <p className="sc-muted">Contando com você. Para {sport.nome.toLowerCase()} nesta quadra, de {min} a {max} vagas.</p>
              </div>
              {base < COTA_MINIMA && <Notice tone="error" icon="error">Cada cota precisa ser de pelo menos {formatBRL(COTA_MINIMA)}. Diminua as vagas.</Notice>}
              {integral ? (
                <Notice tone="warn" icon="timer">Está em cima da hora para dividir o valor. Você paga a quadra inteira agora e o jogo já fica confirmado.</Notice>
              ) : (
                <Check checked={aberto} onChange={setAberto} hint="O jogo aparece em “Jogos com vaga” até as vagas acabarem.">Abrir vagas para quem quiser jogar</Check>
              )}
            </>
          )}

          {passo === 2 && (
            <>
              <fieldset className={styles.options}>
                <legend>E se alguém não pagar até o prazo?</legend>
                <Radio name="regra" title="Eu cubro o que faltar" checked={regra === 'cobre'} disabled={!pode.cobre} onChange={() => setRegra('cobre')}>
                  O jogo acontece de qualquer jeito. Se 2 pessoas não pagarem, você paga {formatBRL(faltando2)}.
                </Radio>
                <Radio name="regra" title="Cancelar e devolver para todos" checked={regra === 'cancela'} disabled={!pode.cancela} onChange={() => setRegra('cancela')}>
                  Se faltar alguma cota, todo mundo recebe o dinheiro de volta.
                </Radio>
                <Radio name="regra" title="Dividir o que faltar entre quem pagou" checked={regra === 'divide'} disabled={!pode.divide} onChange={() => setRegra('divide')}>
                  {pode.divide ? `Se 2 pessoas não pagarem, cada um paga mais ${formatBRL(Math.ceil(faltando2 / Math.max(1, vagas - 2)))}, se aceitar.` : 'Precisa de pelo menos 3h até o jogo.'}
                </Radio>
              </fieldset>
              {regra === 'cobre' && (
                <fieldset className={styles.options}>
                  <legend>Como você garante o que faltar?</legend>
                  <Radio name="garantia" title="Cartão de crédito" checked={garantia === 'cartao'} onChange={() => setGarantia('cartao')}>
                    Separamos até {formatBRL(slot.preco - minha)} no limite e cobramos só o que faltar.
                  </Radio>
                  <Radio name="garantia" title="Pix no fim do prazo" checked={garantia === 'pix'} disabled={!viavel('cobre', 'pix')} onChange={() => setGarantia('pix')}>
                    Você recebe um Pix com o valor que faltar. Se não pagar, o jogo é cancelado.
                  </Radio>
                </fieldset>
              )}
              {regra === 'divide' && (
                <div>
                  <h2 className={styles.label}>Limite a mais por pessoa</h2>
                  <Stepper label="Limite a mais por pessoa" value={teto} min={10} max={100} step={10} format={(n) => `${n}%`} onChange={setTeto} />
                  <p className="sc-muted">Ninguém paga mais que {formatBRL(Math.floor((base * teto) / 100))} a mais. Se precisar passar disso, o jogo é cancelado.</p>
                </div>
              )}
            </>
          )}

          {passo === 3 && (
            <>
              <ul className={`sc-lines ${styles.review}`}>
                <li><span>Esporte</span><strong>{sport.nome}</strong><button type="button" className="sc-link" onClick={() => setPasso(0)}>Editar<span className={styles.sr}> esporte</span></button></li>
                <li><span>Vagas</span><strong>{vagas}{aberto && !integral ? ', abertas para outras pessoas' : ''}</strong><button type="button" className="sc-link" onClick={() => setPasso(1)}>Editar<span className={styles.sr}> vagas</span></button></li>
                {!integral && <li><span>Se alguém não pagar</span><strong>{REGRAS[regra]}</strong><button type="button" className="sc-link" onClick={() => setPasso(2)}>Editar<span className={styles.sr}> regra</span></button></li>}
                {!integral && <li><span>Prazo para pagar</span><strong>{quando(prazo.cotas, agora)}</strong></li>}
                <li><span>Cancelamento grátis</span><strong>{slot.inicio - arena.cancelHoras * HORA > agora ? `até ${quando(slot.inicio - arena.cancelHoras * HORA, agora)}` : 'só enquanto o jogo não for confirmado'}</strong></li>
              </ul>
              <p className="sc-muted">Ao continuar, você concorda com os Termos de uso.</p>
            </>
          )}

          <Actions>
            {passo < 3 ? (
              <Button disabled={base < COTA_MINIMA} onClick={() => setPasso(proximo)}>Continuar</Button>
            ) : (
              <Button variant="bright" onClick={criar}>Criar e pagar {formatBRL(pagaAgora)}</Button>
            )}
          </Actions>
        </div>

        <aside className="sc-panel sc-sticky sc-stack" aria-label="Resumo do jogo">
          <div>
            <h2>{arena.nome}</h2>
            <p className="sc-muted">{quadra.nome}</p>
            <p className="sc-muted">{periodo(slot)}</p>
          </div>
          <div style={{ width: '100%' }}>
            <Values
              rows={[
                ['Quadra', formatBRL(slot.preco)],
                [`Dividido por ${vagas}`, `${formatBRL(base)} cada`],
                ...(minha !== base && !integral ? [['Sua cota, com arredondamento', formatBRL(minha)] as [string, string]] : []),
                ['Taxa de conveniência', formatBRL(TAXA.pix)],
              ]}
              total={['Você paga agora', formatBRL(pagaAgora)]}
            />
          </div>
        </aside>
      </div>

      {saindo && (
        <Modal title="Sair sem criar o jogo?" onClose={() => setSaindo(false)}>
          <p>O que você preencheu será perdido.</p>
          <Actions>
            <Button variant="outline" onClick={() => navigate(`/quadra/${quadra.id}`)}>Sair</Button>
            <Button onClick={() => setSaindo(false)}>Continuar criando</Button>
          </Actions>
        </Modal>
      )}
    </div>
  )
}
