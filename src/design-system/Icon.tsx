import type { CSSProperties } from 'react'

type Props = {
  name: string
  size?: number
  fill?: boolean
  className?: string
  style?: CSSProperties
}

/** Ícone Material Symbols Rounded (mesma família de ícones do app). */
export default function Icon({ name, size = 24, fill, className, style }: Props) {
  return (
    <span
      className={`material-symbols-rounded${fill ? ' fill' : ''}${className ? ' ' + className : ''}`}
      style={{ fontSize: size, ...style }}
      aria-hidden="true"
    >
      {name}
    </span>
  )
}
