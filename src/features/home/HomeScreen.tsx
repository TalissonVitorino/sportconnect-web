import { useNavigate } from 'react-router-dom'
import type { Jogo } from '../../data/types'
import { useStore } from '../../state/context'
import { SPORT_LIST } from '../../data/sports'
import { cobranca, pagas, participa, pendentes, statusDe } from '../../lib/rules'
import GameCard from '../../design-system/GameCard/GameCard'
import Button from '../../design-system/Button/Button'
import { Actions, Empty, Notice } from '../../design-system/ui/ui'
import styles from './HomeScreen.module.css'

/** Meia quadra vista de cima: as linhas de cal que cortam o topo do site. */
function CourtLines() {
  return (
    <svg className={styles.lines} viewBox="0 0 600 480" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="5">
        <path d="M3 40H560V440H3Z" />
        <path d="M560 110H400V370H560M560 180H490V300H560" />
        <path d="M400 190A70 70 0 0 0 400 290" />
        <path d="M3 130A110 110 0 0 1 3 350" />
      </g>
      <circle cx="445" cy="240" r="9" fill="currentColor" />
    </svg>
  )
}

function Jogos({ titulo, jogos }: { titulo: string; jogos: Jogo[] }) {
  if (!jogos.length) return null
  return (
    <section className={styles.section}>
      <h2>{titulo}</h2>
      <div className="sc-grid sc-games">
        {jogos.map((j) => <GameCard key={j.id} jogo={j} />)}
      </div>
    </section>
  )
}

export default function HomeScreen() {
  const navigate = useNavigate()
  const { s, eu, agora, mudar, avisar } = useStore()

  const ativos = s.jogos.filter((j) => ['rascunho', 'aguardando', 'confirmado', 'andamento'].includes(statusDe(j, agora))).sort((a, b) => a.inicio - b.inicio)
  const meus = ativos.filter((j) => participa(j, eu?.id))
  const decidir = meus.filter((j) => j.resolvendo && typeof cobranca(j, eu!.id, agora) !== 'string')
  const pagar = meus.filter((j) => j.status === 'rascunho')
  const proximos = meus.filter((j) => !decidir.includes(j) && !pagar.includes(j))
  const comVaga = ativos.filter((j) => j.aberto && !participa(j, eu?.id) && j.status === 'aguardando' && !j.resolvendo && pendentes(j).length && pagas(j) < j.vagas)

  function buscar(form: FormData) {
    const params = new URLSearchParams()
    for (const campo of ['q', 'esporte']) {
      const valor = String(form.get(campo) ?? '').trim()
      if (valor) params.set(campo, valor)
    }
    navigate(`/buscar?${params}`)
  }

  async function lembretes(sim: boolean) {
    const permitido = sim && 'Notification' in window && (await Notification.requestPermission()) === 'granted'
    mudar((x) => ({ ...x, lembretes: permitido }))
    if (sim) avisar(permitido ? 'Lembretes ativados. Eles chegam enquanto o site estiver aberto.' : 'O navegador não permitiu os lembretes.')
  }

  return (
    <>
      <section className={styles.hero}>
        <CourtLines />
        <div className={`sc-container ${styles.heroInner}`}>
          <h1 className={styles.heroTitle}>{eu ? `E aí, ${eu.nome.split(' ')[0]}!` : 'E aí!'} Onde vai ser o próximo jogo?</h1>
          <p className={styles.heroText}>Escolha a quadra, divida o valor e jogue quando todo mundo pagar.</p>
          <form className={styles.search} action={buscar}>
            <label className={styles.field}>
              Local
              <input name="q" placeholder="Arena ou bairro" />
            </label>
            <label className={styles.field}>
              Esporte
              <select name="esporte" defaultValue="">
                <option value="">Todos</option>
                {SPORT_LIST.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}
              </select>
            </label>
            <Button variant="bright" type="submit">Buscar quadra</Button>
          </form>
        </div>
      </section>

      <div className="sc-container">
        <Jogos titulo="Precisa da sua resposta" jogos={decidir} />
        <Jogos titulo="Falta pagar" jogos={pagar} />
        <Jogos titulo="Seus próximos jogos" jogos={proximos} />
        {eu && !meus.length && (
          <section className={styles.section}>
            <Empty title="Nenhum jogo marcado" action={{ label: 'Criar jogo', to: '/criar' }}>
              Escolha a quadra, mande o link e cada um paga a sua parte.
            </Empty>
          </section>
        )}
        {meus.length > 0 && s.lembretes === undefined && (
          <section className={styles.section}>
            <Notice icon="notifications_active">
              <strong>Quer um lembrete antes do prazo?</strong>
              <p>Avisamos 2h e 30min antes de acabar o tempo para pagar.</p>
              <Actions>
                <Button variant="text" onClick={() => lembretes(true)}>Ativar lembretes</Button>
                <Button variant="text" onClick={() => lembretes(false)}>Agora não</Button>
              </Actions>
            </Notice>
          </section>
        )}
        <Jogos titulo="Jogos com vaga perto de você" jogos={comVaga} />
      </div>
    </>
  )
}
