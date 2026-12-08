import { useParams } from 'react-router-dom'
import { useStore } from '../../state/context'
import { periodo } from '../../lib/dates'
import { baixarAgenda, linkConvite, whatsapp } from '../../lib/share'
import Button from '../../design-system/Button/Button'
import Icon from '../../design-system/Icon'
import { Empty } from '../../design-system/ui/ui'
import styles from './Confirmado.module.css'

export default function ConfirmadoScreen() {
  const { id } = useParams()
  const { s } = useStore()
  const j = s.jogos.find((x) => x.id === id && x.status === 'confirmado')
  const arena = s.arenas.find((a) => a.id === j?.arenaId)
  if (!j || !arena) return <div className="sc-container sc-page"><Empty title="Esse jogo ainda não está confirmado" action={{ label: 'Ver meus jogos', to: '/jogos' }} /></div>

  return (
    <div className={styles.screen}>
      <div className="sc-container">
        <span className={styles.badge}><Icon name="check" size={64} /></span>
        <h1>Fechou!</h1>
        <p className={styles.sub}>{j.titulo} está confirmado. A quadra é de vocês.</p>
        <p>{arena.nome}</p>
        <p>{periodo(j)}</p>
        <div className={styles.actions}>
          <Button icon="calendar_add_on" onClick={() => baixarAgenda(j, arena)}>Adicionar à agenda</Button>
          <Button variant="outline" href={whatsapp(`Jogo confirmado!\n${arena.nome}\n${periodo(j)}\nTodo mundo pagou e a quadra está garantida.\n${linkConvite(j)}`)}>Avisar a galera</Button>
          <Button variant="text" to={`/jogo/${j.id}`}>Ver o jogo</Button>
        </div>
      </div>
    </div>
  )
}
