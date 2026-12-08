import { Link } from 'react-router-dom'
import styles from './SiteFooter.module.css'

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`sc-container ${styles.row}`}>
        <img src="/logo.svg" alt="SportConnect" />
        <nav aria-label="Rodapé" className={styles.links}>
          <Link to="/boas-vindas">Como funciona</Link>
          <Link to="/ajuda">Ajuda</Link>
          <Link to="/termos">Termos de uso</Link>
          <Link to="/privacidade">Privacidade</Link>
        </nav>
        <p>Projeto acadêmico da PUC Minas. Arenas, jogos e pagamentos são fictícios.</p>
      </div>
    </footer>
  )
}
