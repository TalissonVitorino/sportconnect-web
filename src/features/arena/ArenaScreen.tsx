import { Link, useParams } from 'react-router-dom'
import { SPORTS } from '../../data/sports'
import { useStore } from '../../state/context'
import { quadrasDa, slotsDoDia } from '../../lib/agenda'
import { copyText } from '../../lib/copy'
import { hora } from '../../lib/dates'
import { formatBRL } from '../../lib/money'
import { endereco, rota } from '../../lib/share'
import CourtGraphic from '../../design-system/CourtGraphic/CourtGraphic'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import Button from '../../design-system/Button/Button'
import Icon from '../../design-system/Icon'
import { Empty } from '../../design-system/ui/ui'
import styles from './Arena.module.css'

export default function ArenaScreen() {
  const { id } = useParams()
  const { s, agora, avisar } = useStore()
  const arena = s.arenas.find((a) => a.id === id)

  if (!arena?.publicada) {
    return (
      <div className="sc-container sc-page">
        <Empty title="Essa arena não está recebendo reservas agora" action={{ label: 'Voltar para a busca', to: '/buscar' }}>Veja outras quadras por perto.</Empty>
      </div>
    )
  }
  const quadras = quadrasDa(s, arena.id)

  return (
    <div className="sc-container sc-page">
      <ScreenHeader title={arena.nome} back="/buscar">
        <p className={`sc-meta ${styles.rating}`}>
          <Icon name="star" size={22} fill /> {arena.avaliacoes ? `${arena.nota.toString().replace('.', ',')} em ${arena.avaliacoes} avaliações` : 'Arena nova, ainda sem avaliações'}
        </p>
      </ScreenHeader>

      <div className="sc-split">
        <div>
          <div className={styles.photos}>
            {arena.fotos.length
              ? arena.fotos.map((f, i) => <img key={i} src={f} alt={`Foto ${i + 1} da ${arena.nome}`} />)
              : quadras[0] && <CourtGraphic sportId={quadras[0].esportes[0].id} height="100%" />}
          </div>
          <p className={styles.about}>{arena.descricao}</p>

          <section className="sc-section">
            <h2>Quadras</h2>
            <ul className="sc-lines">
              {quadras.map((q) => {
                const livres = slotsDoDia(s, q, agora).filter((x) => x.estado === 'livre' && x.inicio > agora)
                return (
                  <li key={q.id}>
                    <div className={styles.court}>
                      <div>
                        <h3>{q.nome}</h3>
                        <p className="sc-muted">{q.piso}, {q.coberta ? 'coberta' : 'descoberta'}</p>
                        <p className="sc-muted">{q.esportes.map((e) => SPORTS[e.id].nome).join(', ')}</p>
                      </div>
                      <p className={styles.courtPrice}>
                        {q.preco === q.precoPico ? formatBRL(q.preco) : `${formatBRL(q.preco)} a ${formatBRL(q.precoPico)}`} por hora
                      </p>
                    </div>
                    <div className={styles.today}>
                      {livres.length ? livres.slice(0, 5).map((x) => <Link key={x.id} to={`/criar?slot=${x.id}`} aria-label={`Reservar hoje às ${hora(x.inicio)}`}>{hora(x.inicio)}</Link>) : <span>Nenhum horário livre hoje</span>}
                      <Link to={`/quadra/${q.id}`}>Ver outros dias</Link>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="sc-section">
            <h2>Estrutura</h2>
            <ul className={styles.amenities}>
              {arena.comodidades.map((c) => <li key={c} className="sc-meta"><Icon name="check" size={24} /> {c}</li>)}
            </ul>
          </section>

          <section className="sc-section">
            <h2>Regras e cancelamento</h2>
            <ul className="sc-lines">
              <li>O horário fica pré-reservado por até {arena.holdHoras}h enquanto a galera paga.</li>
              <li>Dá para cancelar de graça até {arena.cancelHoras}h antes do jogo. Todo mundo recebe o dinheiro de volta.</li>
              <li>Quem não aparece no jogo não recebe reembolso.</li>
            </ul>
          </section>
        </div>

        <aside className="sc-panel sc-sticky sc-stack" aria-label="Contato">
          <p className="sc-meta"><Icon name="location_on" /> {endereco(arena)}</p>
          <p className="sc-meta"><Icon name="schedule" /> {arena.horario}</p>
          <p className="sc-meta"><Icon name="call" /> <a href={`tel:${arena.telefone.replace(/\D/g, '')}`}>{arena.telefone}</a></p>
          <Button full href={rota(arena)} icon="directions">Como chegar</Button>
          <Button full variant="outline" icon="link" onClick={async () => (await copyText(location.href)) && avisar('Link da arena copiado.')}>Copiar link da arena</Button>
        </aside>
      </div>
    </div>
  )
}
