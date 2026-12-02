import type { ButtonHTMLAttributes, ReactNode } from 'react'
import styles from './Button.module.css'

type Variant = 'primary' | 'bright' | 'tonal' | 'secondary' | 'outline' | 'text'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  icon?: string
  full?: boolean
  children: ReactNode
}

export default function Button({ variant = 'primary', icon, full, children, className, ...rest }: Props) {
  return (
    <button
      className={[styles.btn, styles[variant], full ? styles.full : '', className ?? ''].join(' ')}
      {...rest}
    >
      {icon && (
        <span className="material-symbols-rounded" style={{ fontSize: 20 }}>
          {icon}
        </span>
      )}
      {children}
    </button>
  )
}
