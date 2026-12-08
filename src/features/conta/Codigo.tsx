import { useEffect, useState } from 'react'
import { telefone } from '../../lib/phone'
import { Field, Notice } from '../../design-system/ui/ui'

const CODIGO = '123456'

/** Confirmação por código de 6 números. Na demonstração, nenhum SMS é enviado. */
export default function Codigo({ celular, onCerto }: { celular: string; onCerto: () => void }) {
  const [codigo, setCodigo] = useState('')
  const [erros, setErros] = useState(0)
  const [espera, setEspera] = useState(30)

  useEffect(() => {
    const t = setInterval(() => setEspera((x) => Math.max(0, x - 1)), 1000)
    return () => clearInterval(t)
  }, [])

  function digitar(v: string) {
    const d = v.replace(/\D/g, '').slice(0, 6)
    setCodigo(d)
    if (d.length < 6) return
    if (d === CODIGO) return onCerto()
    setCodigo('')
    setErros(erros + 1)
    if (erros === 4) setEspera(60)
  }
  const bloqueado = erros >= 5

  return (
    <>
      <p>Enviamos 6 números para {telefone(celular)}.</p>
      <Notice>Demonstração: nenhum SMS é enviado. Use o código <strong>{CODIGO}</strong>.</Notice>
      <Field
        label="Código de 6 números" inputMode="numeric" autoComplete="one-time-code" autoFocus disabled={bloqueado}
        value={codigo} onChange={(e) => digitar(e.target.value)}
        error={bloqueado ? 'Muitas tentativas seguidas. Espere para tentar de novo.' : erros > 0 && !codigo && 'Código incorreto. Confira os números e digite de novo.'}
      />
      <p>
        {espera > 0 ? `${bloqueado ? 'Tentar de novo' : 'Reenviar código'} em ${espera}s` : (
          <button type="button" className="sc-link" onClick={() => { setEspera(30); setErros(0) }}>{bloqueado ? 'Tentar de novo' : 'Reenviar código'}</button>
        )}
      </p>
    </>
  )
}
