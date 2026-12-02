export type Money = number // sempre em centavos de BRL (inteiro)

/** Formata centavos como moeda pt-BR, ex.: 123456 -> "R$ 1.234,56". */
export function formatBRL(cents: Money): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100)
}

export type Split = {
  totalCents: Money
  vagas: number
  /** Cota de cada jogador (exceto o organizador). */
  cotaBaseCents: Money
  /** Cota do organizador: cobre a sobra de centavos para a soma bater exatamente. */
  cotaOrganizadorCents: Money
}

/**
 * Divide `totalCents` em `vagas` cotas. A sobra de centavos vai para a cota do
 * organizador (RN-04 do app), de modo que a soma das cotas seja sempre == total.
 */
export function splitCost(totalCents: Money, vagas: number): Split {
  if (vagas <= 0) throw new Error('vagas deve ser maior que zero')
  const cotaBaseCents = Math.floor(totalCents / vagas)
  const cotaOrganizadorCents = totalCents - cotaBaseCents * (vagas - 1)
  return { totalCents, vagas, cotaBaseCents, cotaOrganizadorCents }
}
