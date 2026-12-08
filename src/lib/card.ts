const digitos = (t: string) => t.replace(/\D/g, '')

/** Cartão de teste que sempre é recusado. */
export const CARTAO_RECUSADO = '4000000000000002'

export function bandeira(numero: string) {
  const d = digitos(numero)
  if (/^(4011(78|79)|431274|438935|451416|45763[12]|457393|504175|5067|509|627780|636297|636368|650|6516|6550)/.test(d)) return 'Elo'
  if (/^(606282|3841)/.test(d)) return 'Hipercard'
  if (/^3[47]/.test(d)) return 'Amex'
  if (/^4/.test(d)) return 'Visa'
  if (/^5[1-5]/.test(d) || (+d.slice(0, 4) >= 2221 && +d.slice(0, 4) <= 2720)) return 'Mastercard'
  return 'Cartão'
}

/** Tamanho + dígito verificador (Luhn). */
export function numeroValido(numero: string) {
  const d = digitos(numero)
  if (d.length < 15 || d.length > 19 || (bandeira(d) === 'Amex' && d.length !== 15)) return false
  const soma = [...d].reverse().reduce((t, ch, i) => {
    const n = i % 2 ? +ch * 2 : +ch
    return t + (n > 9 ? n - 9 : n)
  }, 0)
  return soma % 10 === 0
}

export function validade(mmaa: string, agora: number): 'ok' | 'invalida' | 'vencida' {
  const d = digitos(mmaa)
  const mes = +d.slice(0, 2)
  if (d.length !== 4 || mes < 1 || mes > 12) return 'invalida'
  return new Date(2000 + +d.slice(2), mes, 1).getTime() <= agora ? 'vencida' : 'ok'
}

export const cvvValido = (cvv: string, numero: string) => digitos(cvv).length === (bandeira(numero) === 'Amex' ? 4 : 3)

/** CPF, CNPJ, e-mail, celular com +55 ou chave aleatória. */
export function chavePixValida(chave: string) {
  const k = chave.trim()
  const n = digitos(k).length
  return (
    (/^[\d.\-/]+$/.test(k) && (n === 11 || n === 14)) ||
    /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(k) ||
    (k.startsWith('+') && (n === 12 || n === 13)) ||
    /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(k)
  )
}
