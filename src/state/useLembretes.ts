import { useEffect } from 'react'
import { useStore } from './context'
import { HORA, MIN, falta } from '../lib/dates'
import { participa } from '../lib/rules'

/** Lembretes do navegador 2h e 30min antes do prazo, enquanto o site está aberto. */
export function useLembretes() {
  const { s, eu, agora } = useStore()
  useEffect(() => {
    if (!s.lembretes || !('Notification' in window) || Notification.permission !== 'granted') return
    for (const j of s.jogos) {
      const resta = (j.prazoCotas ?? 0) - agora
      if (j.status !== 'aguardando' || j.resolvendo || !participa(j, eu?.id) || resta <= 0) continue
      const marco = resta <= 30 * MIN ? '30min' : resta <= 2 * HORA ? '2h' : null
      const chave = `lembrete-${j.id}-${marco}`
      if (!marco || sessionStorage.getItem(chave)) continue
      sessionStorage.setItem(chave, '1')
      new Notification(j.titulo, { body: `Faltam ${falta(resta)} para acabar o prazo de pagamento.`, tag: chave })
    }
  }, [s, eu, agora])
}
