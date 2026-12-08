import type { Arena, Jogo } from '../data/types'
import { hora, periodo, quando } from './dates'
import { formatBRL } from './money'
import { cotaBase, pendentes } from './rules'

export const whatsapp = (texto: string) => `https://wa.me/?text=${encodeURIComponent(texto)}`
export const linkConvite = (j: Jogo) => `${location.origin}/convite/${j.codigo}`
export const endereco = (a: Arena) => `${a.rua}, ${a.numero}, ${a.bairro}, São Paulo`
export const rota = (a: Arena) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${a.nome}, ${endereco(a)}`)}`

export function mensagemConvite(j: Jogo, a: Arena, agora: number) {
  return [
    `Bora pro ${j.titulo}?`,
    `Onde: ${a.nome}`,
    `Quando: ${periodo(j)}`,
    `Sua cota: ${formatBRL(cotaBase(j))}`,
    j.prazoCotas ? `Pague pelo link até ${quando(j.prazoCotas, agora)} pra garantir sua vaga.` : 'Pague pelo link pra garantir sua vaga.',
    linkConvite(j),
  ].join('\n')
}
export const mensagemLembrete = (j: Jogo, agora: number, nome?: string) =>
  `${nome ? `Oi, ${nome}! ` : ''}Faltam ${pendentes(j).length} cotas pro ${j.titulo} e o prazo é ${quando(j.prazoCotas ?? agora, agora)}. Quem ainda não pagou, paga pelo link:\n${linkConvite(j)}`

export function baixar(nome: string, tipo: string, conteudo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: `${tipo};charset=utf-8` }))
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  URL.revokeObjectURL(url)
}

/** Arquivo de agenda que abre no Google Agenda, Apple Calendário e Outlook. */
export function baixarAgenda(j: Jogo, a: Arena) {
  const utc = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, '')
  const texto = (t: string) => t.replace(/([\\,;])/g, '\\$1')
  baixar(`${j.titulo} ${hora(j.inicio)}.ics`, 'text/calendar', [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SportConnect//PT-BR', 'BEGIN:VEVENT', `UID:${j.id}@sportconnect`,
    `DTSTAMP:${utc(Date.now())}`, `DTSTART:${utc(j.inicio)}`, `DTEND:${utc(j.fim)}`, `SUMMARY:${texto(j.titulo)}`,
    `LOCATION:${texto(`${a.nome}, ${endereco(a)}`)}`, 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n'))
}

/** Reduz a foto antes de salvar no navegador. */
export async function lerFoto(arquivo: File, lado: number): Promise<string> {
  const img = await createImageBitmap(arquivo)
  const escala = Math.min(1, lado / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = img.width * escala
  canvas.height = img.height * escala
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.8)
}
