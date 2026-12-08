import { startTransition, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../../state/context'
import { avisosDe } from '../../lib/avisos'
import { diaRelativo, hora, periodo } from '../../lib/dates'
import { pagamentosDe } from '../../lib/pagamentos'
import { participa, statusDe } from '../../lib/rules'
import { baixar } from '../../lib/share'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import Button from '../../design-system/Button/Button'
import Icon from '../../design-system/Icon'
import { Actions, Check, Empty, Notice } from '../../design-system/ui/ui'
import Codigo from './Codigo'
import Esportes from './Esportes'
import styles from './Conta.module.css'

export function MeusEsportesScreen() {
  return (
    <div className="sc-container sc-page">
      <ScreenHeader title="Meus esportes" back="/perfil"><p className={styles.lead}>Na busca, as quadras desses esportes aparecem primeiro.</p></ScreenHeader>
      <Esportes />
    </div>
  )
}

export function CartoesScreen() {
  const { s, mudar, avisar } = useStore()
  return (
    <div className="sc-container sc-page">
      <ScreenHeader title="Cartões salvos" back="/perfil" />
      {!s.cartoes.length && <Empty title="Nenhum cartão salvo">Quando você pagar com cartão e marcar “Salvar cartão”, ele aparece aqui.</Empty>}
      <ul className={`sc-lines ${styles.list}`}>
        {s.cartoes.map((c) => (
          <li key={c.id} className={styles.row}>
            <Icon name="credit_card" size={28} />
            <span><strong>{c.bandeira} final {c.final}</strong><br />Validade {c.validade}</span>
            <Button variant="danger" onClick={() => { mudar((x) => ({ ...x, cartoes: x.cartoes.filter((y) => y.id !== c.id) })); avisar('Cartão removido.') }}>Remover</Button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function AvisosScreen() {
  const { s, eu, agora, mudar } = useStore()
  const lista = avisosDe(s, eu?.id, agora)
  const marcar = (ids: string[]) => mudar((x) => ({ ...x, avisosLidos: [...new Set([...x.avisosLidos, ...ids])] }))
  const novos = lista.filter((a) => !s.avisosLidos.includes(a.id))
  return (
    <div className="sc-container sc-page">
      <ScreenHeader title="Avisos" />
      {!lista.length && <Empty title="Tudo em dia">Avisos de pagamento e confirmação de jogos aparecem aqui.</Empty>}
      {novos.length > 0 && <Button variant="text" onClick={() => marcar(novos.map((a) => a.id))}>Marcar todos como lidos</Button>}
      <ul className={`sc-lines ${styles.list}`}>
        {lista.map((a) => (
          <li key={a.id}>
            <Link to={a.id.startsWith('resolver') ? `/jogo/${a.jogoId}/resolver` : `/jogo/${a.jogoId}`} className={styles.notice} onClick={() => marcar([a.id])}>
              <Icon name={a.icon} size={28} />
              <span>
                <strong>{a.titulo}{novos.includes(a) && <em>Novo</em>}</strong>
                <span>{a.texto}</span>
                <span className="sc-muted">{diaRelativo(a.em, agora)} às {hora(a.em)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function PrivacidadeDadosScreen() {
  const { s, eu, mudar } = useStore()
  if (!eu) return null
  const exportar = () =>
    baixar('meus-dados-sportconnect.json', 'application/json', JSON.stringify({
      perfil: { ...eu, foto: eu.foto ? 'sim' : 'não' }, esportes: s.esportes,
      jogos: s.jogos.filter((j) => participa(j, eu.id)).map((j) => ({ titulo: j.titulo, quando: periodo(j), status: j.status })),
      pagamentos: pagamentosDe(s, eu.id).map(({ jogo, cota }) => ({ jogo: jogo.titulo, centavos: cota.valor + cota.taxa, em: new Date(cota.pagaEm!).toISOString(), reembolso: cota.reembolso?.valor })),
    }, null, 2))
  return (
    <div className="sc-container sc-page">
      <ScreenHeader title="Privacidade e dados" back="/perfil" />
      <section>
        <h2 className={styles.heading}>O que você autoriza</h2>
        <Check checked={eu.marketing} onChange={(v) => mudar((x) => ({ ...x, usuarios: x.usuarios.map((u) => (u.id === eu.id ? { ...u, marketing: v } : u)) }))} hint="Avisos de pagamento e de jogo chegam sempre.">Novidades e promoções</Check>
      </section>
      <section className="sc-section">
        <h2>Seus dados</h2>
        <p className={styles.gap}>Um arquivo com seu perfil, jogos e pagamentos.</p>
        <Button icon="download" onClick={exportar}>Baixar meus dados</Button>
      </section>
      <section className="sc-section">
        <h2>Documentos</h2>
        <p><Link to="/termos">Termos de uso</Link></p>
        <p><Link to="/privacidade">Política de privacidade</Link></p>
      </section>
      <section className="sc-section">
        <h2>Excluir conta</h2>
        <p className={styles.gap}>Apaga seu perfil e seus dados pessoais.</p>
        <Button variant="danger" to="/perfil/excluir">Excluir conta</Button>
      </section>
    </div>
  )
}

export function ExcluirContaScreen() {
  const { s, eu, agora, mudar, avisar } = useStore()
  const navigate = useNavigate()
  const [codigo, setCodigo] = useState(false)
  if (!eu) return null
  const pendentes = s.jogos.filter((j) => participa(j, eu.id) && ['aguardando', 'confirmado', 'andamento'].includes(statusDe(j, agora)))
  const ultimo = pendentes.sort((a, b) => b.inicio - a.inicio)[0]

  function excluir() {
    startTransition(() => {
      navigate('/')
      mudar((x) => ({
        ...x, usuarioId: null, usuarios: x.usuarios.filter((u) => u.id !== eu!.id), cartoes: [], esportes: [], origem: undefined,
        // Os pagamentos ficam, sem o nome da pessoa.
        jogos: x.jogos.map((j) => ({
          ...j, organizadorNome: j.organizadorId === eu!.id ? 'Conta excluída' : j.organizadorNome,
          cotas: j.cotas.map((c) => (c.pessoaId === eu!.id ? { ...c, nome: 'Conta excluída' } : c)), fila: j.fila.filter((p) => p.id !== eu!.id),
        })),
      }))
    })
    avisar('Conta excluída. Foi bom jogar com você.')
  }
  return (
    <div className="sc-container sc-page">
      <ScreenHeader title="Excluir conta" back="/perfil/privacidade" />
      <div className="sc-form">
        {codigo ? <Codigo celular={eu.celular} onCerto={excluir} /> : (
          <>
            <ul className={styles.bullets}>
              <li>Seu nome, celular, e-mail e foto são apagados.</li>
              <li>Comprovantes ficam guardados pelo prazo exigido por lei, sem identificar você.</li>
              <li>Isso não pode ser desfeito.</li>
            </ul>
            {ultimo && <Notice tone="warn">Você tem {pendentes.length === 1 ? 'um jogo marcado' : `${pendentes.length} jogos marcados`}. O último é {ultimo.titulo}, {periodo(ultimo)}. Sua vaga continua paga.</Notice>}
            <Actions>
              <Button variant="outline" to="/perfil/privacidade">Manter minha conta</Button>
              <Button variant="danger" onClick={() => setCodigo(true)}>Continuar e excluir</Button>
            </Actions>
          </>
        )}
      </div>
    </div>
  )
}

const FAQ = [
  ['Quando minha vaga fica garantida?', 'Assim que seu pagamento é confirmado. O jogo fecha quando todas as cotas são pagas.'],
  ['E se o jogo não fechar?', 'Vale a regra que o organizador escolheu: ele cobre o que faltar, o jogo é cancelado com reembolso para todos, ou quem pagou divide o restante.'],
  ['Como peço reembolso?', 'Se você sair antes de o jogo ser confirmado, o reembolso é automático. Acompanhe em Perfil, Pagamentos e reembolsos.'],
  ['Paguei e não apareceu. E agora?', 'O Pix costuma confirmar em segundos. Se passar de 10 minutos, fale com a gente com o comprovante em mãos.'],
]
export function AjudaScreen() {
  const { reiniciar, avisar } = useStore()
  return (
    <div className="sc-container sc-page">
      <h1>Ajuda</h1>
      <div className={styles.faq}>
        {FAQ.map(([q, r]) => <details key={q}><summary>{q}</summary><p>{r}</p></details>)}
      </div>
      <section className="sc-section">
        <h2>Ainda precisa de ajuda?</h2>
        <p>Este é um projeto acadêmico, então não há atendimento de verdade. No produto final, o contato seria por WhatsApp e e-mail, todos os dias, das 8h às 22h.</p>
      </section>
      <section className="sc-section">
        <h2>Demonstração</h2>
        <p className={styles.gap}>Volta os jogos, pagamentos e arenas para os dados de exemplo e entra como Rafael.</p>
        <Button variant="outline" onClick={() => { reiniciar(); avisar('Os dados de demonstração voltaram ao início.') }}>Reiniciar demonstração</Button>
      </section>
    </div>
  )
}

export function LegalScreen({ doc }: { doc: 'termos' | 'privacidade' }) {
  return (
    <div className="sc-container sc-page">
      <h1>{doc === 'termos' ? 'Termos de uso' : 'Política de privacidade'}</h1>
      <div className={`sc-form ${styles.legal}`}>
        {doc === 'termos' ? (
          <>
            <p>O SportConnect ajuda grupos a reservar quadras e dividir o valor. Cada pessoa paga a própria cota, e o horário fica pré-reservado até o prazo mostrado no jogo.</p>
            <p>Antes de pagar, você vê a regra do jogo para quando alguém não paga. Se o jogo for cancelado, o valor e a taxa voltam para você.</p>
          </>
        ) : (
          <>
            <p>Usamos seu celular para identificar você. Seus dados de pagamento ficam com o intermediador.</p>
            <p>Você pode baixar ou apagar seus dados quando quiser, em Perfil, Privacidade e dados. Nesta demonstração, tudo fica salvo só no seu navegador.</p>
          </>
        )}
        <p className="sc-muted">Texto resumido para o projeto acadêmico, sem revisão jurídica.</p>
      </div>
    </div>
  )
}
