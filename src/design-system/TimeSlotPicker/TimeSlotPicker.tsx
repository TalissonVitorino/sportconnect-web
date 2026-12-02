import type { Slot, SlotEstado } from '../../data/types'
import styles from './TimeSlotPicker.module.css'

const LABEL: Record<SlotEstado, string> = {
  disponivel: 'Livre',
  ocupado: 'Ocupado',
  prereservado: 'Pré-reserva',
}

export default function TimeSlotPicker({
  slots,
  selectedId,
  onSelect,
}: {
  slots: Slot[]
  selectedId?: string
  onSelect: (s: Slot) => void
}) {
  return (
    <div className={styles.grid}>
      {slots.map((s) => {
        const disabled = s.estado === 'ocupado'
        const selected = s.id === selectedId
        return (
          <button
            key={s.id}
            type="button"
            disabled={disabled}
            className={[styles.slot, styles[s.estado], selected ? styles.selected : ''].join(' ')}
            onClick={() => !disabled && onSelect(s)}
          >
            <span className={styles.hora}>{s.hora}</span>
            <span className={styles.estado}>{LABEL[s.estado]}</span>
          </button>
        )
      })}
    </div>
  )
}
