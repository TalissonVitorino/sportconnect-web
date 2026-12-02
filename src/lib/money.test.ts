import { describe, it, expect } from 'vitest'
import { formatBRL, splitCost } from './money'

// Intl pode usar NBSP ( ) ou narrow NBSP ( ) entre "R$" e o número.
const norm = (s: string) => s.replace(/[  ]/g, ' ')

describe('formatBRL', () => {
  it('formata centavos em BRL pt-BR', () => {
    expect(norm(formatBRL(123456))).toBe('R$ 1.234,56')
    expect(norm(formatBRL(2000))).toBe('R$ 20,00')
    expect(norm(formatBRL(0))).toBe('R$ 0,00')
  })
})

describe('splitCost', () => {
  it('divide igual quando não há sobra (R$ 240,00 / 12)', () => {
    const s = splitCost(24000, 12)
    expect(s.cotaBaseCents).toBe(2000)
    expect(s.cotaOrganizadorCents).toBe(2000)
    expect(s.cotaBaseCents * (s.vagas - 1) + s.cotaOrganizadorCents).toBe(24000)
  })

  it('joga a sobra de centavos na cota do organizador (R$ 240,00 / 7)', () => {
    const s = splitCost(24000, 7)
    expect(s.cotaBaseCents).toBe(3428)
    expect(s.cotaOrganizadorCents).toBe(3432)
    expect(s.cotaBaseCents * (s.vagas - 1) + s.cotaOrganizadorCents).toBe(24000)
    expect(s.cotaOrganizadorCents).toBeGreaterThanOrEqual(s.cotaBaseCents)
  })

  it('rejeita vagas <= 0', () => {
    expect(() => splitCost(1000, 0)).toThrow()
  })
})
