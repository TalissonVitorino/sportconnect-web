import { useState, type FormEvent, type ReactNode } from 'react'
import { useStore } from '../../state/context'
import { RAFAEL } from '../../data/seed'
import Button from '../../design-system/Button/Button'
import { Field } from '../../design-system/ui/ui'

/** Chave da sessão (por aba): depois de entrar, a tela não aparece de novo até fechar a aba. */
const CHAVE = 'sportconnect-demo-entrou'

/**
 * LOGIN FICTÍCIO DE DEMONSTRAÇÃO.
 * Qualquer nome é aceito. A conta usada é a do Rafael (que tem a arena de demonstração),
 * com o nome digitado. Não há checagem de senha nem de celular. Depois, trocar por login real.
 */
export default function PortaoDemo({ children }: { children: ReactNode }) {
  const [entrou, setEntrou] = useState(() => {
    try {
      return sessionStorage.getItem(CHAVE) === '1'
    } catch {
      return false
    }
  })

  if (entrou) return children
  return <LoginDemo onEntrar={() => setEntrou(true)} />
}

function LoginDemo({ onEntrar }: { onEntrar: () => void }) {
  const { mudar } = useStore()
  const [nome, setNome] = useState('')

  function enviar(e: FormEvent) {
    e.preventDefault()
    const escolhido = nome.trim().slice(0, 40) || 'Visitante'
    mudar((x) => ({
      ...x,
      usuarioId: RAFAEL.id,
      usuarios: x.usuarios.some((u) => u.id === RAFAEL.id)
        ? x.usuarios.map((u) => (u.id === RAFAEL.id ? { ...u, nome: escolhido } : u))
        : [...x.usuarios, { id: RAFAEL.id, nome: escolhido, celular: '', email: '', marketing: false }],
    }))
    try {
      sessionStorage.setItem(CHAVE, '1')
    } catch {
      // Sem sessionStorage: a tela aparece de novo ao recarregar. Não quebra o site.
    }
    onEntrar()
  }

  return (
    <div className="sc-container sc-page">
      <h1>SportConnect</h1>
      <p className="sc-muted">Entre com qualquer nome para ver a demonstração.</p>
      <form className="sc-form" onSubmit={enviar}>
        <Field label="Seu nome" autoComplete="name" autoFocus maxLength={40} value={nome} onChange={(e) => setNome(e.target.value)} />
        <Button type="submit">Entrar</Button>
      </form>
    </div>
  )
}
