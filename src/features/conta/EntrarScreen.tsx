import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '../../state/context'
import { celularValido, soDigitos, telefone } from '../../lib/phone'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import Button from '../../design-system/Button/Button'
import { Check, Field } from '../../design-system/ui/ui'
import Codigo from './Codigo'

export default function EntrarScreen() {
  const { s, mudar } = useStore()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [passo, setPasso] = useState<'celular' | 'codigo' | 'nome'>('celular')
  const [celular, setCelular] = useState('')
  const [nome, setNome] = useState('')
  const [marketing, setMarketing] = useState(false)
  const [erro, setErro] = useState(false)
  const voltar = params.get('voltar')
  // Só caminhos deste site.
  const destino = voltar && /^\/(?!\/)/.test(voltar) ? voltar : null

  function enviar(e: FormEvent) {
    e.preventDefault()
    if (passo === 'celular') {
      setErro(!celularValido(celular))
      if (celularValido(celular)) setPasso('codigo')
      return
    }
    if (nome.trim().length < 2) return setErro(true)
    const id = `u-${Date.now()}`
    mudar((x) => ({ ...x, usuarioId: id, usuarios: [...x.usuarios, { id, nome: nome.trim(), celular, email: '', marketing }] }))
    navigate(destino ?? '/boas-vindas', { replace: true })
  }

  function codigoCerto() {
    const conta = s.usuarios.find((u) => u.celular === celular)
    if (!conta) return setPasso('nome')
    mudar((x) => ({ ...x, usuarioId: conta.id }))
    navigate(destino ?? '/', { replace: true })
  }

  return (
    <div className="sc-container sc-page">
      <ScreenHeader
        title={{ celular: 'Entre com seu celular', codigo: 'Digite o código', nome: 'Como a galera te chama?' }[passo]}
        {...(passo === 'codigo' && { onBack: () => setPasso('celular') })}
      />
      <form className="sc-form" onSubmit={enviar} noValidate>
        {passo === 'celular' && (
          <>
            <Field
              label="Celular com DDD" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="(11) 98765-4321" autoFocus
              value={telefone(celular)} onChange={(e) => { setCelular(soDigitos(e.target.value)); setErro(false) }}
              error={erro && 'Digite o DDD e os 9 números, por exemplo (11) 98765-4321.'}
              hint="Para entrar como Rafael, da demonstração, use (11) 98765-4321."
            />
            <Button type="submit">Receber código</Button>
          </>
        )}
        {passo === 'codigo' && <Codigo celular={celular} onCerto={codigoCerto} />}
        {passo === 'nome' && (
          <>
            <Field label="Nome ou apelido" autoComplete="name" autoFocus maxLength={40} value={nome} onChange={(e) => { setNome(e.target.value); setErro(false) }} error={erro && 'Use pelo menos 2 letras.'} />
            <Check checked={marketing} onChange={setMarketing}>Quero receber novidades e promoções</Check>
            <Button type="submit">Continuar</Button>
            <p className="sc-muted">Ao continuar, você concorda com os <Link to="/termos">Termos de uso</Link> e a <Link to="/privacidade">Política de privacidade</Link>.</p>
          </>
        )}
      </form>
    </div>
  )
}
