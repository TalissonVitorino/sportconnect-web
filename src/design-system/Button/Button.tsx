import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../Icon'
import styles from './Button.module.css'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'bright' | 'outline' | 'text' | 'danger'
  icon?: string
  full?: boolean
  /** Página do site. */
  to?: string
  /** Endereço externo: abre em outra aba. */
  href?: string
  children: ReactNode
}

export default function Button({ variant = 'primary', icon, full, to, href, children, className, type = 'button', ...rest }: Props) {
  const cls = [styles.btn, styles[variant], full && styles.full, className].filter(Boolean).join(' ')
  const miolo = (
    <>
      {icon && <Icon name={icon} size={22} />}
      {children}
    </>
  )
  if (to) return <Link to={to} className={cls}>{miolo}</Link>
  if (href) return <a href={href} className={cls} target="_blank" rel="noreferrer">{miolo}</a>
  return <button type={type} className={cls} {...rest}>{miolo}</button>
}
