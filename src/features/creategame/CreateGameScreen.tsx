import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { arenaById } from '../../data/arenas'
import { SPORTS } from '../../data/sports'
import { useGameFlow } from '../../state/GameFlowContext'
import PriceBreakdown from '../../design-system/PriceBreakdown/PriceBreakdown'
import Button from '../../design-system/Button/Button'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import Icon from '../../design-system/Icon'
import styles from './CreateGameScreen.module.css'

const REGRAS = [
  { id: 'a', titulo: 'Organizador cobre a diferença', desc: 'Se faltar pagamento, você paga o resto (padrão).' },
  { id: 'b', titulo: 'Cancelar e reembolsar', desc: 'Se não fechar no prazo, todos são reembolsados.' },
  { id: 'c', titulo: 'Re-ratear entre quem pagou', desc: 'A diferença é dividida entre os pagantes.' },
]

export default function CreateGameScreen() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { createGame } = useGameFlow()

  const arena = arenaById(params.get('arena') ?? '') ?? arenaById('vila-madalena')!
  const hora = params.get('slot') ?? '20h'
  const sportId = arena.sportIds[0]
  const [vagas, setVagas] = useState(sportId === 'beachtennis' || sportId === 'padel' ? 4 : 12)
  const [regra, setRegra] = useState('a')
  const quando = useMemo(() => `hoje · ${hora}`, [hora])

  function confirmar() {
    const id = createGame({
      arenaId: arena.id,
      arenaNome: arena.nome,
      courtNome: arena.courts[0].nome,
      sportId,
      vagas,
      totalCents: arena.precoHoraCents,
      quando,
    })
    navigate(`/jogo/${id}`)
  }

  return (
    <div className={styles.screen}>
      <ScreenHeader title="Criar jogo" />

      <p className={styles.where}>
        <Icon name="stadium" size={18} /> {arena.nome} · {arena.courts[0].nome}
      </p>
      <p className={styles.where}>
        <Icon name="schedule" size={18} /> {quando}
      </p>

      <h2 className={styles.label}>Esporte</h2>
      <div className={styles.sportPill}>
        <span className="material-symbols-rounded" style={{ fontSize: 20 }}>
          {SPORTS[sportId].icon}
        </span>
        {SPORTS[sportId].nome}
      </div>

      <h2 className={styles.label}>Quantas vagas?</h2>
      <div className={styles.stepper}>
        <button onClick={() => setVagas((v) => Math.max(2, v - 1))} aria-label="menos vagas">
          <Icon name="remove" size={22} />
        </button>
        <span className="sc-num">{vagas}</span>
        <button onClick={() => setVagas((v) => Math.min(22, v + 1))} aria-label="mais vagas">
          <Icon name="add" size={22} />
        </button>
      </div>

      <h2 className={styles.label}>Rateio</h2>
      <PriceBreakdown totalCents={arena.precoHoraCents} vagas={vagas} />

      <h2 className={styles.label}>Se faltar pagamento…</h2>
      <div className={styles.regras}>
        {REGRAS.map((r) => (
          <button
            key={r.id}
            type="button"
            className={regra === r.id ? styles.regraOn : styles.regra}
            onClick={() => setRegra(r.id)}
          >
            <span className={styles.radio}>{regra === r.id && <span className={styles.radioDot} />}</span>
            <span className={styles.regraText}>
              <strong>{r.titulo}</strong>
              <span className={styles.regraDesc}>{r.desc}</span>
            </span>
          </button>
        ))}
      </div>

      <div className={styles.footer}>
        <Button variant="bright" full icon="bolt" onClick={confirmar}>
          Confirmar e pagar minha cota
        </Button>
      </div>
    </div>
  )
}
