import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { State } from '../data/types'
import { estadoInicial, renovarDemonstracao } from '../data/seed'
import { passarTempo } from '../lib/rules'
import { StoreContext, type Store } from './context'

const CHAVE = 'sportconnect-v1'

function carregar(): State {
  const agora = Date.now()
  try {
    const salvo = localStorage.getItem(CHAVE)
    if (salvo) return renovarDemonstracao(JSON.parse(salvo), agora)
  } catch {
    // Armazenamento bloqueado ou dados corrompidos: começa do zero.
  }
  return estadoInicial(agora)
}

/** Aplica prazos vencidos; devolve o mesmo estado quando nada mudou. */
function aplicarPrazos(s: State, agora: number): State {
  const jogos = s.jogos.map((j) => passarTempo(j, agora))
  return jogos.some((j, i) => j !== s.jogos[i]) ? { ...s, jogos } : s
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [agora, setAgora] = useState(Date.now)
  const [s, setS] = useState(() => aplicarPrazos(carregar(), Date.now()))
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    const t = setInterval(() => {
      setAgora(Date.now())
      setS((x) => aplicarPrazos(x, Date.now()))
    }, 10_000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(s))
    } catch {
      // Sem espaço (fotos grandes) ou modo privado: o site segue funcionando sem salvar.
    }
  }, [s])

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(''), 5000)
    return () => clearTimeout(t)
  }, [aviso])

  const mudar = useCallback((f: (s: State) => State) => {
    setAgora(Date.now())
    setS(f)
  }, [])

  const store = useMemo<Store>(
    () => ({
      s,
      agora,
      eu: s.usuarios.find((u) => u.id === s.usuarioId),
      mudar,
      mudarJogo: (id, f) => mudar((x) => ({ ...x, jogos: x.jogos.map((j) => (j.id === id ? f(j) : j)) })),
      avisar: setAviso,
      reiniciar: () => mudar(() => estadoInicial(Date.now())),
    }),
    [s, agora, mudar],
  )

  return (
    <StoreContext.Provider value={store}>
      {children}
      <div className="sc-toast" role="status">
        {aviso && <p>{aviso}</p>}
      </div>
    </StoreContext.Provider>
  )
}
