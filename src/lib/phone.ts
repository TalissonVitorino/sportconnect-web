export const soDigitos = (t: string, n = 11) => t.replace(/\D/g, '').slice(0, n)
/** 11987654321 → (11) 98765-4321 */
export function telefone(t: string) {
  const d = soDigitos(t)
  if (d.length < 3) return d
  const meio = d.length > 10 ? 7 : 6
  return `(${d.slice(0, 2)}) ${d.slice(2, meio)}${d.length > meio ? `-${d.slice(meio)}` : ''}`
}
export const celularValido = (t: string) => /^\d{2}9\d{8}$/.test(soDigitos(t))
export const emailValido = (t: string) => !t || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t)
