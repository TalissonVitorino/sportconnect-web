import { useNavigate } from 'react-router-dom'
import { GAMES } from '../../data/games'
import GameCard from '../../design-system/GameCard/GameCard'
import Button from '../../design-system/Button/Button'
import Icon from '../../design-system/Icon'
import styles from './HomeScreen.module.css'

export default function HomeScreen() {
  const navigate = useNavigate()
  const proximos = GAMES.filter((g) => g.voceOrganiza)
  const comVaga = GAMES.filter((g) => g.vagasAbertas)

  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <h1 className={styles.greeting}>E aí, Rafael!</h1>
        <button className={styles.bell} aria-label="Notificações">
          <Icon name="notifications" size={26} />
          <span className={styles.badge}>6</span>
        </button>
      </header>

      <h2 className={styles.section}>Seus próximos jogos</h2>
      <div className={styles.list}>
        {proximos.map((g) => (
          <GameCard key={g.id} game={g} />
        ))}
      </div>

      <h2 className={styles.section}>Jogos com vaga perto de você</h2>
      <div className={styles.list}>
        {comVaga.map((g) => (
          <GameCard key={g.id} game={g} />
        ))}
      </div>

      <div className={styles.fabWrap}>
        <Button variant="bright" icon="add" onClick={() => navigate('/buscar')}>
          Criar jogo
        </Button>
      </div>
    </div>
  )
}
