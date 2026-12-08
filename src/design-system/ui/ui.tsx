import { useEffect, useId, useRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../Icon'
import Button from '../Button/Button'
import styles from './ui.module.css'

/** Campo de texto com rótulo, ajuda e erro ligados para leitores de tela. */
export function Field({ label, hint, error, ...input }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string | false }) {
  const id = useId()
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={!!error} aria-describedby={error || hint ? `${id}-msg` : undefined} {...input} />
      {(error || hint) && (
        <p id={`${id}-msg`} className={error ? styles.error : styles.hint}>
          {error || hint}
        </p>
      )}
    </div>
  )
}

export function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <label className={styles.field}>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, t]) => (
          <option key={v} value={v}>{t}</option>
        ))}
      </select>
    </label>
  )
}

/** Botões de escolha: uma opção (value texto) ou várias (value lista). */
export function Chips<T extends string | number>({ label, options, value, onChange }: {
  label: string
  options: { id: T; nome: string; icon?: string }[]
  value: T | T[]
  onChange: (id: T) => void
}) {
  return (
    <div className={styles.chips} role="group" aria-label={label}>
      {options.map((o) => {
        const on = Array.isArray(value) ? value.includes(o.id) : value === o.id
        return (
          <button key={o.id} type="button" aria-pressed={on} onClick={() => onChange(o.id)}>
            {o.icon && <Icon name={o.icon} size={20} />}
            {o.nome}
          </button>
        )
      })}
    </div>
  )
}

export function Stepper({ label, value, min, max, onChange, format = String, step = 1 }: {
  label: string; value: number; min: number; max: number; onChange: (n: number) => void; format?: (n: number) => string; step?: number
}) {
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <button type="button" aria-label={`Diminuir: ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>
        <Icon name="remove" />
      </button>
      <output className="sc-num">{format(value)}</output>
      <button type="button" aria-label={`Aumentar: ${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}>
        <Icon name="add" />
      </button>
    </div>
  )
}

export function Check({ children, hint, checked, onChange }: { children: ReactNode; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className={styles.check}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        {children}
        {hint && <span className={styles.hint}>{hint}</span>}
      </span>
    </label>
  )
}

/** Opção grande de escolha única, com explicação. */
export function Radio({ name, title, checked, disabled, onChange, children }: {
  name: string; title: string; checked: boolean; disabled?: boolean; onChange: () => void; children?: ReactNode
}) {
  return (
    <label className={styles.radio}>
      <input type="radio" name={name} checked={checked} disabled={disabled} onChange={onChange} />
      <span>
        <strong>{title}</strong>
        <span className={styles.hint}>{children}</span>
      </span>
    </label>
  )
}

/** Janela de confirmação. Fecha com Esc, no X ou em "voltar". */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const d = ref.current
    d?.showModal()
    return () => d?.close()
  }, [])
  return (
    <dialog ref={ref} className={styles.modal} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); onClose() }}>
      <header>
        <h2 id={id}>{title}</h2>
        <button type="button" aria-label="Fechar" onClick={onClose}>
          <Icon name="close" size={26} />
        </button>
      </header>
      {children}
    </dialog>
  )
}
export const Actions = ({ children }: { children: ReactNode }) => <div className={styles.actions}>{children}</div>

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: { label: string; to?: string; onClick?: () => void } }) {
  return (
    <div className={styles.empty}>
      <h2>{title}</h2>
      <p>{children}</p>
      {action && <Button to={action.to} onClick={action.onClick}>{action.label}</Button>}
    </div>
  )
}

export function Notice({ icon = 'info', tone = 'info', children }: { icon?: string; tone?: 'info' | 'warn' | 'error' | 'ok'; children: ReactNode }) {
  return (
    <div className={`${styles.notice} ${styles[tone]}`} role={tone === 'error' ? 'alert' : undefined}>
      <Icon name={icon} size={24} />
      <div>{children}</div>
    </div>
  )
}

export function RowLink({ to, icon, title, text }: { to: string; icon: string; title: string; text?: string }) {
  return (
    <Link to={to} className={styles.row}>
      <Icon name={icon} size={26} />
      <span>
        <strong>{title}</strong>
        {text && <span className={styles.hint}>{text}</span>}
      </span>
      <Icon name="chevron_right" size={24} />
    </Link>
  )
}

/** Linhas de valores: rótulo à esquerda, valor à direita. */
export function Values({ rows, total }: { rows: [string, string][]; total?: [string, string] }) {
  return (
    <dl className={styles.values}>
      {rows.map(([a, b]) => (
        <div key={a}><dt>{a}</dt><dd>{b}</dd></div>
      ))}
      {total && <div className={styles.total}><dt>{total[0]}</dt><dd className="sc-num">{total[1]}</dd></div>}
    </dl>
  )
}

export function Avatar({ nome, foto, size = 48 }: { nome: string; foto?: string; size?: number }) {
  const partes = nome.trim().split(/\s+/)
  const iniciais = (partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')
  return (
    <span className={styles.avatar} style={{ width: size, height: size, fontSize: size * 0.36 }} aria-hidden="true">
      {foto ? <img src={foto} alt="" /> : iniciais.toUpperCase()}
    </span>
  )
}
