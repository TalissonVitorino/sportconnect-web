import { useSyncExternalStore } from 'react'

const ouvir = (f: () => void) => {
  addEventListener('online', f)
  addEventListener('offline', f)
  return () => {
    removeEventListener('online', f)
    removeEventListener('offline', f)
  }
}

export default function Offline() {
  const online = useSyncExternalStore(ouvir, () => navigator.onLine)
  return online ? null : <p className="sc-offline" role="status">Você está sem internet. Os dados na tela podem estar desatualizados.</p>
}
