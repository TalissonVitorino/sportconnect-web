import { useState } from 'react'
import Button from '../../design-system/Button/Button'
import Icon from '../../design-system/Icon'
import { Actions, Field, Modal, Select } from '../../design-system/ui/ui'
import styles from './Jogo.module.css'

export default function Avaliacao({ pessoas, onClose, onEnviar }: { pessoas: string[]; onClose: () => void; onEnviar: () => void }) {
  const [presenca, setPresenca] = useState<Record<string, string>>({})
  const [nota, setNota] = useState(0)
  const [texto, setTexto] = useState('')
  return (
    <Modal title="Como foi o jogo?" onClose={onClose}>
      <p>Marque quem apareceu. Só o SportConnect vê a sua marcação.</p>
      <div className={styles.presenca}>
        {pessoas.map((n) => (
          <Select key={n} label={n} value={presenca[n] ?? 'foi'} onChange={(v) => setPresenca({ ...presenca, [n]: v })} options={[['foi', 'Foi'], ['atraso', 'Chegou com atraso'], ['nao', 'Não foi']]} />
        ))}
      </div>
      <fieldset className={styles.stars}>
        <legend>E a quadra?</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" aria-label={`${n} de 5 estrelas`} aria-pressed={nota === n} onClick={() => setNota(n)}>
            <Icon name="star" size={36} fill={n <= nota} />
          </button>
        ))}
      </fieldset>
      <Field label="Quer contar algo para a arena? (opcional)" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <Actions>
        <Button disabled={!nota} onClick={onEnviar}>Enviar avaliação</Button>
      </Actions>
    </Modal>
  )
}
