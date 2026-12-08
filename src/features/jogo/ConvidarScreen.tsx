import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useStore } from '../../state/context'
import { copyText } from '../../lib/copy'
import { linkConvite, mensagemConvite, whatsapp } from '../../lib/share'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import Button from '../../design-system/Button/Button'
import { Actions, Empty } from '../../design-system/ui/ui'
import styles from './Convite.module.css'

export default function ConvidarScreen() {
  const { id } = useParams()
  const { s, agora, avisar } = useStore()
  const [editada, setEditada] = useState<string | null>(null)
  const j = s.jogos.find((x) => x.id === id)
  const arena = s.arenas.find((a) => a.id === j?.arenaId)
  if (!j || !arena) return <div className="sc-container sc-page"><Empty title="Jogo não encontrado" action={{ label: 'Ver meus jogos', to: '/jogos' }} /></div>
  const texto = editada ?? mensagemConvite(j, arena, agora)

  return (
    <div className="sc-container sc-page">
      <ScreenHeader title="Chame a galera" back={`/jogo/${j.id}`} />
      <div className="sc-form">
        <p>Mande o link no grupo. Cada um paga a própria cota e a vaga fica garantida.</p>
        <label className={styles.message}>
          Mensagem do convite
          <textarea rows={8} value={texto} onChange={(e) => setEditada(e.target.value)} />
        </label>
        <Actions>
          <Button href={whatsapp(texto)} icon="chat">Enviar no WhatsApp</Button>
          <Button variant="outline" icon="link" onClick={async () => (await copyText(linkConvite(j))) && avisar('Link copiado. Cole no grupo da galera.')}>Copiar link</Button>
          <Button variant="text" to={`/convite/${j.codigo}`}>Ver como a galera vê</Button>
        </Actions>
      </div>
    </div>
  )
}
