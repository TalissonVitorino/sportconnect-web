import { useState, type ChangeEvent, type FormEvent } from 'react'
import type { Usuario } from '../../data/types'
import { useStore } from '../../state/context'
import { celularValido, emailValido, soDigitos, telefone } from '../../lib/phone'
import { lerFoto } from '../../lib/share'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import Button from '../../design-system/Button/Button'
import { Actions, Avatar, Field } from '../../design-system/ui/ui'
import Codigo from './Codigo'

export default function EditarPerfilScreen() {
  const { eu, mudar, avisar } = useStore()
  const [nome, setNome] = useState(eu?.nome ?? '')
  const [email, setEmail] = useState(eu?.email ?? '')
  const [erros, setErros] = useState(false)
  const [novo, setNovo] = useState<string | null>(null)
  const [codigo, setCodigo] = useState(false)
  if (!eu) return null

  const salvar = (dados: Partial<Usuario>, texto: string) => {
    mudar((x) => ({ ...x, usuarios: x.usuarios.map((u) => (u.id === eu.id ? { ...u, ...dados } : u)) }))
    avisar(texto)
  }
  async function foto(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return
    try {
      salvar({ foto: await lerFoto(arquivo, 320) }, 'Foto atualizada.')
    } catch {
      avisar('Não deu para abrir essa foto. Use JPG ou PNG.')
    }
  }
  function enviar(e: FormEvent) {
    e.preventDefault()
    const ok = nome.trim().length >= 2 && emailValido(email)
    setErros(!ok)
    if (ok) salvar({ nome: nome.trim(), email }, 'Perfil atualizado.')
  }

  return (
    <div className="sc-container sc-page">
      <ScreenHeader title="Editar perfil" back="/perfil" />
      <div className="sc-form">
        <Avatar nome={eu.nome} foto={eu.foto} size={112} />
        <Field label="Foto (opcional)" type="file" accept="image/*" onChange={foto} hint="Ajuda a galera a te reconhecer no jogo." />
        {eu.foto && <Actions><Button variant="text" onClick={() => salvar({ foto: undefined }, 'Foto removida.')}>Remover foto</Button></Actions>}
      </div>
      <form className="sc-form sc-section" onSubmit={enviar} noValidate>
        <Field label="Nome ou apelido" autoComplete="name" maxLength={40} value={nome} onChange={(e) => setNome(e.target.value)} error={erros && nome.trim().length < 2 && 'Use pelo menos 2 letras.'} />
        <Field label="E-mail (opcional)" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value.trim())} hint="Para receber os comprovantes." error={erros && !emailValido(email) && 'Confira o e-mail. Exemplo: nome@email.com'} />
        <Actions><Button type="submit">Salvar</Button></Actions>
      </form>
      <section className="sc-section">
        <h2>Celular</h2>
        <div className="sc-form">
          {novo === null ? (
            <>
              <p>{telefone(eu.celular)}</p>
              <Actions><Button variant="outline" onClick={() => setNovo('')}>Trocar celular</Button></Actions>
            </>
          ) : codigo ? (
            <Codigo celular={novo} onCerto={() => { salvar({ celular: novo }, 'Celular trocado.'); setNovo(null); setCodigo(false) }} />
          ) : (
            <>
              <Field label="Novo celular com DDD" type="tel" value={telefone(novo)} onChange={(e) => setNovo(soDigitos(e.target.value))} />
              <Actions>
                <Button disabled={!celularValido(novo)} onClick={() => setCodigo(true)}>Receber código</Button>
                <Button variant="text" onClick={() => setNovo(null)}>Cancelar</Button>
              </Actions>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
