import type { ChangeEvent } from 'react'
import { SPORTS } from '../../data/sports'
import { useStore } from '../../state/context'
import { ocupacao, quadrasDa, slotsDoDia } from '../../lib/agenda'
import { formatBRL } from '../../lib/money'
import { lerFoto } from '../../lib/share'
import Button from '../../design-system/Button/Button'
import { Empty, Field } from '../../design-system/ui/ui'
import { useArena } from './useArena'
import { TIPOS } from './tipos'
import styles from './MinhaArena.module.css'

export default function QuadrasScreen() {
  const { s, agora, avisar } = useStore()
  const { arena, mudarArena } = useArena()
  const quadras = quadrasDa(s, arena.id)

  async function adicionar(e: ChangeEvent<HTMLInputElement>) {
    const campo = e.target
    const arquivos = [...(campo.files ?? [])].slice(0, 5 - arena.fotos.length)
    try {
      mudarArena({ fotos: [...arena.fotos, ...(await Promise.all(arquivos.map((f) => lerFoto(f, 900))))] })
      avisar('Fotos adicionadas.')
    } catch {
      avisar('Não deu para abrir essa foto. Use JPG ou PNG.')
    }
    campo.value = ''
  }

  return (
    <>
      <div className={styles.between}>
        <h1>Quadras</h1>
        {quadras.length > 0 && <Button icon="add" to="/minha-arena/quadras/nova">Adicionar quadra</Button>}
      </div>
      {!quadras.length && (
        <Empty title="Cadastre sua primeira quadra" action={{ label: 'Adicionar quadra', to: '/minha-arena/quadras/nova' }}>
          Informe esportes, horários e preço. Em seguida, os atletas já podem reservar.
        </Empty>
      )}
      <ul className={`sc-lines ${styles.top}`}>
        {quadras.map((q) => (
          <li key={q.id} className={styles.between}>
            <div>
              <h2>{q.nome}</h2>
              <p>{TIPOS[q.tipo]}, {q.piso.toLowerCase()}, {q.coberta ? 'coberta' : 'descoberta'}</p>
              <p className="sc-muted">{q.esportes.map((e) => `${SPORTS[e.id].nome} (até ${e.cap})`).join(', ')}</p>
              <p className="sc-muted">{formatBRL(q.preco)} por hora, {formatBRL(q.precoPico)} no pico. {ocupacao(slotsDoDia(s, q, agora)).pct}% ocupada hoje.</p>
            </div>
            <Button variant="outline" to={`/minha-arena/quadras/${q.id}`}>Editar</Button>
          </li>
        ))}
      </ul>
      <section className="sc-section">
        <h2>Fotos da arena</h2>
        {arena.fotos.length > 0 && (
          <ul className={styles.photos}>
            {arena.fotos.map((f, i) => (
              <li key={i}>
                <img src={f} alt={`Foto ${i + 1}`} />
                <Button variant="text" aria-label={`Remover foto ${i + 1}`} onClick={() => mudarArena({ fotos: arena.fotos.filter((_, k) => k !== i) })}>Remover</Button>
              </li>
            ))}
          </ul>
        )}
        {arena.fotos.length < 5 && (
          <div className="sc-form"><Field label="Adicionar fotos" type="file" accept="image/*" multiple onChange={adicionar} hint="Até 5 fotos. Mostre a quadra inteira, com boa luz e sem pessoas identificáveis." /></div>
        )}
      </section>
    </>
  )
}
