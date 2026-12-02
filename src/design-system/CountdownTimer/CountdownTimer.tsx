import { useEffect, useState } from 'react'
import Icon from '../Icon'

/** Contador regressivo simples (prazo do hold). */
export default function CountdownTimer({ seconds }: { seconds: number }) {
  const [s, setS] = useState(seconds)
  useEffect(() => {
    const t = setInterval(() => setS((x) => Math.max(0, x - 1)), 1000)
    return () => clearInterval(t)
  }, [])

  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const txt = h > 0 ? `${h}h ${m}min` : `${m}min ${String(sec).padStart(2, '0')}s`

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
      <Icon name="timer" size={18} /> {txt}
    </span>
  )
}
