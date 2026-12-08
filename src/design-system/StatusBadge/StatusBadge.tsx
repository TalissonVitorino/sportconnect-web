import type { Jogo } from '../../data/types'
import { pagas, statusDe, STATUS_LABEL } from '../../lib/rules'
import Icon from '../Icon'
import styles from './StatusBadge.module.css'

const ICON = {
  rascunho: 'hourglass_top', aguardando: 'hourglass_top', confirmado: 'check_circle', andamento: 'play_circle',
  concluido: 'sports_score', cancelado: 'cancel', expirado: 'timer_off',
}

export default function StatusBadge({ jogo, agora, detalhe }: { jogo: Jogo; agora: number; detalhe?: boolean }) {
  const st = statusDe(jogo, agora)
  const label =
    st !== 'aguardando' ? STATUS_LABEL[st] : jogo.resolvendo ? 'Prazo encerrado' : detalhe ? `${pagas(jogo)} de ${jogo.vagas} pagas` : STATUS_LABEL[st]
  return (
    <span className={`${styles.badge} ${styles[st]}`}>
      <Icon name={ICON[st]} size={18} fill />
      {label}
    </span>
  )
}
