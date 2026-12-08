import { describe, expect, it } from 'vitest'
import type { Jogo } from '../data/types'
import { jogosDeDemonstracao, RAFAEL, ATLETAS, estadoInicial } from '../data/seed'
import { acharSlot, proximoDiaUtil, repasseDe, slotsDoDia } from './agenda'
import { chavePixValida, numeroValido, validade } from './card'
import { HORA, MIN } from './dates'
import { cobranca, encerrar, pagar, pagas, passarTempo, pendentes, podeEntrarNaFila, prazos, regraViavel, sair, somar } from './rules'

const agora = new Date(2026, 11, 3, 10).getTime()
const jogo = (id: string): Jogo => jogosDeDemonstracao(agora).find((j) => j.id === id)!
const [bruno] = ATLETAS

describe('prazos', () => {
  it('termina no máximo 2h antes do jogo, com 30 min para resolver', () => {
    expect(prazos(agora, agora + 5 * HORA, 'cobre', 'pix', 24)).toEqual({ hold: agora + 3 * HORA, cotas: agora + 2.5 * HORA })
    expect(prazos(agora, agora + 99 * HORA, 'cancela', undefined, 4).cotas).toBe(agora + 4 * HORA)
  })
  it('recusa quando não sobram 30 min para pagar', () => {
    expect(regraViavel(agora, agora + 3 * HORA - 1, 'divide', undefined, 4)).toBe(false)
    expect(regraViavel(agora, agora + 2.5 * HORA, 'cancela', undefined, 4)).toBe(true)
  })
})

describe('pagamento', () => {
  it('cada pessoa paga só a própria cota', () => {
    const j = jogo('racha')
    expect(cobranca(j, RAFAEL.id, agora)).toBe('ja_pagou')
    expect(pagar(j, RAFAEL, 'pix', agora)).toBe(j)
  })
  it('confirma quando a última cota é paga e depois fica lotado', () => {
    let j = jogo('beach-duplas')
    j = pagar(j, RAFAEL, 'pix', agora)
    expect([pagas(j), j.status]).toEqual([3, 'aguardando'])
    j = pagar(j, bruno, 'cartao', agora)
    expect(j.status).toBe('confirmado')
    expect(cobranca(j, 'outra', agora)).toBe('lotado')
  })
})

describe('falta de pagamento', () => {
  const vencido = (j: Jogo, mais: Partial<Jogo>) => passarTempo({ ...j, ...mais }, j.prazoCotas!)
  it('cancela e devolve tudo, com a taxa', () => {
    const j = vencido(jogo('racha'), { regra: 'cancela' })
    expect(j.status).toBe('expirado')
    expect(j.cotas[0].reembolso?.valor).toBe(3000 + 150)
  })
  it('cobra do cartão do organizador', () => {
    const j = vencido(jogo('racha'), { garantia: 'cartao' })
    expect([j.status, j.cotas.filter((c) => c.coberta).length]).toEqual(['confirmado', 4])
  })
  it('espera o Pix do organizador até o fim da pré-reserva', () => {
    const j = jogo('volei-cobrir')
    expect(cobranca(j, RAFAEL.id, agora)).toMatchObject({ tipo: 'cobertura', valor: somar(pendentes(j)), semTaxa: true })
    expect(pagar(j, RAFAEL, 'pix', agora).status).toBe('confirmado')
    expect(passarTempo(j, j.prazoHold!).status).toBe('expirado')
  })
  it('divide exatamente o que falta entre quem pagou', () => {
    const j = jogo('volei')
    expect(j.resolvendo).toBe(true)
    expect(somar(pendentes(j))).toBe(2 * 2200)
    expect(pagar(j, RAFAEL, 'pix', agora).cotas.filter((c) => c.complemento && c.status === 'paga')).toHaveLength(1)
  })
  it('desiste de dividir quando passa do limite por pessoa', () => {
    expect(vencido(jogo('racha'), { regra: 'divide', teto: 10 }).status).toBe('expirado')
  })
})

it('sair devolve a cota sem a taxa e abre a vaga', () => {
  const j = sair(jogo('racha'), bruno.id, agora)
  expect([pagas(j), pendentes(j).length]).toEqual([7, 5])
  expect(j.cotas.find((c) => c.reembolso)?.reembolso?.valor).toBe(3000)
})

it('lista de espera: entra só em jogo lotado e paga a vaga oferecida', () => {
  expect(podeEntrarNaFila(jogo('racha'), 'x', agora)).toBe(false)
  const j = jogo('padel-quintas')
  expect(podeEntrarNaFila(j, RAFAEL.id, agora)).toBe(true)
  const novo = pagar(j, RAFAEL, 'pix', agora, j.cotas[2].id)
  expect([pagas(novo), novo.cotas[2].status]).toEqual([4, 'reembolsada'])
})

describe('agenda e repasses', () => {
  const s = estadoInicial(agora)
  it('mostra o jogo no horário dele e libera quando é cancelado', () => {
    const j = s.jogos.find((x) => x.id === 'racha')!
    expect(acharSlot(s, j.slotId)?.slot).toMatchObject({ estado: 'prereservado', preco: 36000, jogoId: 'racha' })
    const livre = { ...s, jogos: [encerrar(j, 'cancelado', agora)], bloqueios: { [j.slotId]: '' } }
    expect(acharSlot(livre, j.slotId)?.slot.estado).toBe('livre')
  })
  it('gera horários de 90 min sem passar do fechamento', () => {
    const q = { ...s.quadras[0], grade: { ...s.quadras[0].grade, duracao: 90 as const } }
    const slots = slotsDoDia(s, q, agora)
    expect(slots).toHaveLength(10)
    expect(slots[0].preco).toBe(42000)
  })
  it('não perde jogos marcados quando a arena muda os horários', () => {
    const j = s.jogos.find((x) => x.id === 'racha')!
    const q = s.quadras.find((x) => x.id === j.quadraId)!
    const com = (grade: object) => slotsDoDia(s, { ...q, grade: { ...q.grade, ...grade } }, j.inicio).filter((x) => x.jogoId === j.id)
    expect(com({ duracao: 90 }).every((x) => x.estado === 'prereservado')).toBe(true)
    expect(com({ duracao: 90 }).length).toBeGreaterThan(0)
    expect(com({ dias: [] })).toHaveLength(1)
  })
  it('desconta a taxa do plano e pula o fim de semana', () => {
    expect(repasseDe(40000, 'pro')).toEqual({ bruto: 40000, taxa: 1600, liquido: 38400 })
    expect(new Date(proximoDiaUtil(new Date(2026, 11, 4, 20).getTime())).getDate()).toBe(7)
  })
})

it('valida cartão e chave Pix', () => {
  expect(numeroValido('4111 1111 1111 1111')).toBe(true)
  expect(numeroValido('4111 1111 1111 1112')).toBe(false)
  expect([validade('1226', agora), validade('1126', agora), validade('1326', agora)]).toEqual(['ok', 'vencida', 'invalida'])
  expect(['a@b.com', '12.345.678/0001-90', '+5511987654321', 'abc'].map(chavePixValida)).toEqual([true, true, true, false])
})

it('os jogos de exemplo não vencem durante uma apresentação', () => {
  for (const j of jogosDeDemonstracao(agora)) expect(passarTempo(j, agora + 6 * HORA - MIN), j.id).toBe(j)
})
