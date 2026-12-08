import { startTransition, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../state/context'
import { telefone } from '../../lib/phone'
import Button from '../../design-system/Button/Button'
import { Actions, Avatar, Modal, RowLink } from '../../design-system/ui/ui'
import styles from './Conta.module.css'

export default function PerfilScreen() {
  const { eu, mudar, reiniciar, avisar } = useStore()
  const navigate = useNavigate()
  const [saindo, setSaindo] = useState(false)
  if (!eu) return null
  // Juntos: se a conta saísse antes da página, o site pediria login.
  const sair = () => startTransition(() => {
    navigate('/')
    mudar((x) => ({ ...x, usuarioId: null }))
  })

  return (
    <div className="sc-container sc-page">
      <div className={styles.me}>
        <Avatar nome={eu.nome} foto={eu.foto} size={96} />
        <div>
          <h1>{eu.nome}</h1>
          <p>{telefone(eu.celular)}</p>
        </div>
        <Button variant="outline" to="/perfil/editar">Editar perfil</Button>
      </div>
      <div className={styles.links}>
        <RowLink to="/jogos" icon="sports_score" title="Meus jogos" />
        <RowLink to="/perfil/pagamentos" icon="payments" title="Pagamentos e reembolsos" />
        <RowLink to="/perfil/esportes" icon="sports_soccer" title="Meus esportes" />
        <RowLink to="/avisos" icon="notifications" title="Avisos" />
        <RowLink to="/perfil/cartoes" icon="credit_card" title="Cartões salvos" />
        <RowLink to="/perfil/privacidade" icon="shield" title="Privacidade e dados" />
        <RowLink to="/ajuda" icon="help" title="Ajuda" />
        <RowLink to="/minha-arena" icon="stadium" title="Minha Arena" />
      </div>
      <Actions>
        <Button variant="outline" onClick={() => setSaindo(true)}>Sair da conta</Button>
        <Button variant="text" onClick={() => { reiniciar(); avisar('Os dados de demonstração voltaram ao início.') }}>Reiniciar demonstração</Button>
      </Actions>
      {saindo && (
        <Modal title="Sair da conta?" onClose={() => setSaindo(false)}>
          <p>Para entrar de novo, use o seu celular. Seus jogos e pagamentos continuam salvos.</p>
          <Actions>
            <Button variant="outline" onClick={() => setSaindo(false)}>Cancelar</Button>
            <Button onClick={sair}>Sair</Button>
          </Actions>
        </Modal>
      )}
    </div>
  )
}
