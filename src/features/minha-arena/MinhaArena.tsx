import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useStore } from '../../state/context'
import { Empty } from '../../design-system/ui/ui'
import { arenaIdDe } from './useArena'
import styles from './MinhaArena.module.css'

const LINKS = [
  ['', 'Painel'], ['agenda', 'Agenda'], ['quadras', 'Quadras'], ['repasses', 'Repasses'],
  ['relatorios', 'Relatórios'], ['regras', 'Regras'], ['cadastro', 'Dados da arena'],
]

export default function MinhaArena() {
  const { s, eu } = useStore()
  const { pathname } = useLocation()
  const arena = s.arenas.find((a) => a.id === arenaIdDe(eu!.id))
  return (
    <div className="sc-container sc-page">
      {arena && (
        <>
          <p className={styles.arena}>{arena.nome}{!arena.publicada && ' (em configuração)'}</p>
          <nav className={styles.nav} aria-label="Minha Arena">
            {LINKS.map(([to, nome]) => (
              <NavLink key={to} to={`/minha-arena${to && `/${to}`}`} end={!to}>{nome}</NavLink>
            ))}
          </nav>
        </>
      )}
      {arena || pathname.endsWith('/cadastro') ? <Outlet context={arena} /> : (
        <Empty title="Você ainda não tem uma arena" action={{ label: 'Cadastrar arena', to: '/minha-arena/cadastro' }}>
          Cadastre sua arena para receber reservas pelo SportConnect.
        </Empty>
      )}
    </div>
  )
}
