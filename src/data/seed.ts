/** Dados de demonstração (os mesmos do app), sempre relativos ao momento atual. */
import type { Arena, Cota, Grade, Jogo, Metodo, Pessoa, Quadra, Regra, SportId, State, TipoQuadra } from './types'
import { HORA, MIN, DIA, inicioDoDia, somaDias } from '../lib/dates'
import { encerrar, novasCotas, passarTempo, prazos, TAXA } from '../lib/rules'
import { noPico, slotId } from '../lib/agenda'

export const RAFAEL = { id: 'u-rafael', nome: 'Rafael Souza' }
export const MINHA_ARENA = 'vila-madalena'

export const ATLETAS: Pessoa[] = [
  'Bruno Lima', 'Carla Mendes', 'Diego Alves', 'Eduarda Rocha', 'Felipe Martins', 'Gabriel Nunes',
  'Helena Dias', 'Igor Pereira', 'Juliana Freitas', 'Lucas Barbosa', 'Mariana Teixeira', 'Nicolas Cardoso',
  'Paula Ribeiro', 'Renato Gomes', 'Sofia Araújo', 'Thiago Moreira', 'Vanessa Castro', 'André Silva',
].map((nome, i) => ({ id: `u-${i + 1}`, nome }))
const gente = (...nomes: string[]) => nomes.map((n) => ATLETAS.find((a) => a.nome.startsWith(n))!)

const arena = (a: Partial<Arena> & Pick<Arena, 'id' | 'nome' | 'documento' | 'rua' | 'numero' | 'bairro' | 'cep' | 'lat' | 'lng' | 'telefone' | 'descricao' | 'comodidades' | 'nota' | 'avaliacoes' | 'holdHoras'>): Arena => ({
  plano: 'basico', cancelHoras: 24, publicada: true, horario: 'Todos os dias, das 7h às 23h', chavePix: a.documento, fotos: [], ...a,
})

const ARENAS: Arena[] = [
  arena({
    id: MINHA_ARENA, nome: 'Arena Vila Madalena Sports', documento: '12.345.678/0001-90', plano: 'pro', chavePix: '',
    rua: 'Rua Fradique Coutinho', numero: '1200', bairro: 'Vila Madalena', cep: '05416001', lat: -23.5568, lng: -46.688,
    telefone: '(11) 3031-4455', holdHoras: 24, nota: 4.8, avaliacoes: 312,
    comodidades: ['Vestiário', 'Estacionamento', 'Bar e lanchonete', 'Iluminação noturna'],
    descricao: 'Dois campos de society com grama sintética nova e quadra coberta de futsal. Bar com telão.',
  }),
  arena({
    id: 'praia-paulista', nome: 'Praia Paulista Beach Club', documento: '23.456.789/0001-01', plano: 'pro', cancelHoras: 12,
    rua: 'Rua dos Pinheiros', numero: '870', bairro: 'Pinheiros', cep: '05422001', lat: -23.5655, lng: -46.6838,
    telefone: '(11) 3062-7788', holdHoras: 6, nota: 4.7, avaliacoes: 198,
    comodidades: ['Vestiário', 'Duchas', 'Aluguel de raquetes', 'Bar e lanchonete'],
    descricao: 'Três quadras de areia tratada com iluminação de LED. Beach tennis, vôlei de praia e futevôlei.',
  }),
  arena({
    id: 'mooca', nome: 'Quadra Central Mooca', documento: '34.567.890/0001-12',
    rua: 'Rua da Mooca', numero: '2100', bairro: 'Mooca', cep: '03104002', lat: -23.559, lng: -46.599,
    telefone: '(11) 2692-1020', holdHoras: 8, nota: 4.4, avaliacoes: 87,
    comodidades: ['Vestiário', 'Arquibancada', 'Bebedouro'],
    descricao: 'Ginásio poliesportivo coberto para futsal, vôlei, basquete e handebol, mais quadra externa de basquete.',
  }),
  arena({
    id: 'moema', nome: 'Padel Point Moema', documento: '45.678.901/0001-23', plano: 'pro',
    rua: 'Avenida Ibirapuera', numero: '2900', bairro: 'Moema', cep: '04029200', lat: -23.6005, lng: -46.665,
    telefone: '(11) 5051-3344', holdHoras: 8, nota: 4.9, avaliacoes: 241,
    comodidades: ['Vestiário', 'Estacionamento', 'Loja de material', 'Café'],
    descricao: 'Quadras de padel panorâmicas com vidro temperado e uma quadra de tênis de saibro.',
  }),
  arena({
    id: 'tatuape', nome: 'Complexo Esportivo Tatuapé', documento: '56.789.012/0001-34',
    rua: 'Rua Tuiuti', numero: '1500', bairro: 'Tatuapé', cep: '03081000', lat: -23.5405, lng: -46.576,
    telefone: '(11) 2295-6060', holdHoras: 12, nota: 4.5, avaliacoes: 156,
    comodidades: ['Vestiário', 'Estacionamento', 'Bar e lanchonete'],
    descricao: 'Complexo com dois campos de society e quadra coberta. Ótimo para rachas de fim de semana.',
  }),
  arena({
    id: 'butanta', nome: 'Areia Butantã Beach Sports', documento: '67.890.123/0001-45',
    rua: 'Rua Alvarenga', numero: '1400', bairro: 'Butantã', cep: '05509002', lat: -23.5718, lng: -46.71,
    telefone: '(11) 3726-9090', holdHoras: 12, nota: 4.6, avaliacoes: 74,
    comodidades: ['Duchas', 'Aluguel de raquetes', 'Estacionamento'],
    descricao: 'Areia fofa perto da USP. Aulas de beach tennis pela manhã e quadras livres à noite.',
  }),
]

export const GRADE_PADRAO: Grade = { dias: [0, 1, 2, 3, 4, 5, 6], abre: 7, fecha: 23, duracao: 60, picoInicio: 18, picoFim: 23 }

const quadra = (
  id: string, arenaId: string, nome: string, tipo: TipoQuadra, piso: string, coberta: boolean,
  esportes: [SportId, number][], preco: number, precoPico: number,
): Quadra => ({
  id, arenaId, nome, tipo, piso, coberta, esportes: esportes.map(([e, cap]) => ({ id: e, cap })),
  preco: preco * 100, precoPico: precoPico * 100, grade: GRADE_PADRAO,
})

const QUADRAS: Quadra[] = [
  quadra('vm-society1', MINHA_ARENA, 'Society 1', 'society', 'Grama sintética', false, [['society', 14]], 280, 360),
  quadra('vm-society2', MINHA_ARENA, 'Society 2', 'society', 'Grama sintética', true, [['society', 16]], 320, 400),
  quadra('vm-futsal', MINHA_ARENA, 'Quadra Futsal', 'poli', 'Piso emborrachado', true, [['futsal', 12], ['volei', 12]], 180, 240),
  quadra('pp-areia1', 'praia-paulista', 'Areia 1', 'areia', 'Areia tratada', false, [['beachtennis', 8], ['voleipraia', 12], ['futevolei', 8]], 140, 180),
  quadra('pp-areia2', 'praia-paulista', 'Areia 2', 'areia', 'Areia tratada', false, [['beachtennis', 4]], 120, 160),
  quadra('pp-areia3', 'praia-paulista', 'Areia 3', 'areia', 'Areia tratada', false, [['futevolei', 8], ['voleipraia', 12]], 130, 170),
  quadra('mc-poli', 'mooca', 'Poliesportiva', 'poli', 'Taco de madeira', true, [['futsal', 14], ['volei', 16], ['basquete', 12], ['handebol', 16]], 150, 220),
  quadra('mc-basquete', 'mooca', 'Quadra de Basquete', 'rapido', 'Piso de concreto', false, [['basquete', 10]], 120, 160),
  quadra('pm-padel1', 'moema', 'Padel 1', 'padel', 'Grama sintética com areia', true, [['padel', 4]], 180, 240),
  quadra('pm-padel2', 'moema', 'Padel 2', 'padel', 'Grama sintética com areia', true, [['padel', 4]], 160, 220),
  quadra('pm-tenis', 'moema', 'Tênis saibro', 'saibro', 'Saibro', false, [['tenis', 4]], 150, 200),
  quadra('tt-society1', 'tatuape', 'Society A', 'society', 'Grama sintética', false, [['society', 16]], 220, 300),
  quadra('tt-society2', 'tatuape', 'Society B', 'society', 'Grama sintética', false, [['society', 14]], 240, 320),
  quadra('tt-futsal', 'tatuape', 'Futsal coberta', 'poli', 'Piso emborrachado', true, [['futsal', 12], ['handebol', 14]], 160, 220),
  quadra('bt-areia1', 'butanta', 'Areia 1', 'areia', 'Areia fofa', false, [['beachtennis', 4]], 120, 150),
  quadra('bt-areia2', 'butanta', 'Areia 2', 'areia', 'Areia fofa', false, [['beachtennis', 8], ['voleipraia', 12]], 130, 170),
  quadra('bt-futevolei', 'butanta', 'Futevôlei', 'areia', 'Areia fofa', false, [['futevolei', 8]], 120, 160),
]

type Spec = {
  id: string; titulo: string; esporte: SportId; quadra: string; dia: number; hora: number; vagas: number
  quem: Pessoa[]; fim?: 'confirmado' | 'cancelado' | 'expirado'; resolvendo?: boolean
  codigo: string; regra?: Regra; aberto?: boolean; haHoras?: number; obs?: string; motivo?: string
}

function montar(s: Spec, agora: number): Jogo {
  const q = QUADRAS.find((x) => x.id === s.quadra)!
  const a = ARENAS.find((x) => x.id === q.arenaId)!
  const d = new Date(somaDias(inicioDoDia(agora), s.dia))
  const inicio = d.setHours(s.hora)
  const total = noPico(q, s.hora) ? q.precoPico : q.preco
  const regra = s.regra ?? 'cobre'
  const garantia: Metodo | undefined = regra === 'cobre' ? 'pix' : undefined
  const ativada = s.dia < 0 ? inicio - 30 * HORA : agora - (s.haHoras ?? 2) * HORA
  const ultimo = s.dia < 0 ? inicio - 3 * HORA : agora - 5 * MIN
  const cotas = novasCotas(s.id, total, s.vagas).map((c, i): Cota => {
    const quem = s.quem[i]
    if (!quem) return c
    const metodo: Metodo = i % 4 === 3 ? 'cartao' : 'pix'
    return {
      ...c, status: 'paga', pessoaId: quem.id, nome: quem.nome, metodo, taxa: TAXA[metodo],
      pagaEm: ativada + ((ultimo - ativada) * i) / s.quem.length,
    }
  })
  const p = prazos(ativada, inicio, regra, garantia, a.holdHoras)
  const jogo: Jogo = {
    id: s.id, codigo: s.codigo, titulo: s.titulo, organizadorId: s.quem[0].id, organizadorNome: s.quem[0].nome,
    esporte: s.esporte, arenaId: a.id, quadraId: q.id, slotId: slotId(q.id, inicio), inicio, fim: inicio + HORA,
    vagas: s.vagas, total, regra, garantia, teto: 50, aberto: !!s.aberto, obs: s.obs, holdHoras: a.holdHoras,
    status: 'aguardando', prazoCotas: p.cotas, prazoHold: p.hold, cotas, fila: [], criadoEm: ativada - 5 * MIN,
  }
  if (s.fim === 'confirmado') return { ...jogo, status: 'confirmado', confirmadoEm: ultimo }
  if (s.fim) return encerrar(jogo, s.fim, s.dia < 0 ? p.cotas : agora - HORA / 2, s.motivo)
  // Prazo das cotas vencido, com bastante tempo para demonstrar a decisão.
  if (s.resolvendo) return { ...passarTempo({ ...jogo, prazoCotas: agora - MIN }, agora), prazoHold: agora + 8 * HORA }
  return jogo
}

export function jogosDeDemonstracao(agora: number): Jogo[] {
  const a = ATLETAS
  const jogos = ([
    { id: 'racha', titulo: 'Racha dos amigos', esporte: 'society', quadra: 'vm-society1', dia: 2, hora: 20, vagas: 12, quem: [RAFAEL, ...a.slice(0, 7)], codigo: 'RACHA8', obs: 'Levar colete claro e escuro. Bar depois do jogo!' },
    { id: 'futsal', titulo: 'Futsal da firma', esporte: 'futsal', quadra: 'vm-futsal', dia: 1, hora: 19, vagas: 10, quem: [RAFAEL, ...a.slice(5, 14)], fim: 'confirmado', codigo: 'FUTSAL', haHoras: 20 },
    { id: 'volei-cobrir', titulo: 'Vôlei de quinta', esporte: 'volei', quadra: 'mc-poli', dia: 2, hora: 19, vagas: 10, quem: [RAFAEL, ...a.slice(1, 8)], resolvendo: true, codigo: 'VOLEI8' },
    { id: 'volei', titulo: 'Vôlei misto da Mooca', esporte: 'volei', quadra: 'mc-poli', dia: 1, hora: 20, vagas: 10, quem: [...gente('Carla'), RAFAEL, ...gente('Helena', 'Igor', 'Paula', 'Renato', 'Bruno', 'Diego')], regra: 'divide', resolvendo: true, codigo: 'VOLEI5' },
    { id: 'beach-domingo', titulo: 'Beach tennis de domingo', esporte: 'beachtennis', quadra: 'pp-areia2', dia: -3, hora: 9, vagas: 4, quem: [...gente('Juliana'), RAFAEL, ...gente('Mariana', 'Felipe')], fim: 'confirmado', codigo: 'BEACH9' },
    { id: 'society-terca', titulo: 'Society de terça', esporte: 'society', quadra: 'vm-society2', dia: -2, hora: 21, vagas: 14, quem: [RAFAEL, ...a.slice(0, 13)], fim: 'confirmado', codigo: 'TERCA1' },
    { id: 'padel', titulo: 'Padel ranking', esporte: 'padel', quadra: 'pm-padel1', dia: -1, hora: 18, vagas: 4, quem: [RAFAEL, ...gente('Bruno', 'Diego')], regra: 'cancela', fim: 'expirado', codigo: 'PADEL4' },
    { id: 'society-aberto', titulo: 'Society aberto: falta gente!', esporte: 'society', quadra: 'tt-society1', dia: 1, hora: 21, vagas: 14, quem: [...gente('Thiago'), ...a.slice(0, 8)], aberto: true, codigo: 'SOC14', haHoras: 3, obs: 'Nível intermediário. Chegue 10 min antes.' },
    { id: 'basquete', titulo: 'Basquete 5x5', esporte: 'basquete', quadra: 'mc-basquete', dia: 3, hora: 19, vagas: 10, quem: gente('Lucas', 'Nicolas', 'Gabriel', 'Igor', 'André', 'Diego'), aberto: true, codigo: 'BASQ10', haHoras: 1 },
    { id: 'beach-duplas', titulo: 'Beach tennis duplas', esporte: 'beachtennis', quadra: 'bt-areia1', dia: 1, hora: 18, vagas: 4, quem: gente('Sofia', 'Vanessa'), aberto: true, codigo: 'BEACH4', haHoras: 1, obs: 'Duplas mistas, nível iniciante.' },
    { id: 'padel-quintas', titulo: 'Padel das quintas', esporte: 'padel', quadra: 'pm-padel2', dia: 2, hora: 20, vagas: 4, quem: gente('Bruno', 'Diego', 'Sofia', 'Vanessa'), fim: 'confirmado', aberto: true, codigo: 'PADEL8', haHoras: 6, obs: 'Nível intermediário.' },
    { id: 'futevolei', titulo: 'Futevôlei de sábado', esporte: 'futevolei', quadra: 'pp-areia3', dia: 2, hora: 8, vagas: 4, quem: [RAFAEL, ...gente('Eduarda')], fim: 'cancelado', codigo: 'FUTV04', motivo: 'Manutenção da areia' },
  ] as Spec[]).map((s) => montar(s, agora))

  // Uma vaga oferecida (para a lista de espera) e um reembolso que precisa de chave Pix.
  jogos.find((j) => j.id === 'padel-quintas')!.cotas[2].oferecida = true
  jogos.find((j) => j.id === 'futevolei')!.cotas[0].reembolso!.falhou = true
  return jogos
}

export function estadoInicial(agora: number): State {
  return {
    semeadoEm: agora,
    usuarioId: RAFAEL.id,
    usuarios: [{ ...RAFAEL, celular: '11987654321', email: 'rafael.souza@email.com', marketing: false }],
    arenas: ARENAS,
    quadras: QUADRAS,
    jogos: jogosDeDemonstracao(agora),
    bloqueios: {},
    avisosLidos: [],
    avaliados: [],
    esportes: [],
    cartoes: [],
  }
}

/** A demonstração envelhece: depois de algumas horas, os jogos de exemplo voltam para datas futuras. */
export function renovarDemonstracao(s: State, agora: number): State {
  if (agora - s.semeadoEm < 6 * HORA) return s
  const exemplos = jogosDeDemonstracao(agora)
  const seus = s.jogos.filter((j) => !exemplos.some((e) => e.id === j.id) && j.inicio > agora - 60 * DIA)
  return { ...s, semeadoEm: agora, jogos: [...seus, ...exemplos], avisosLidos: [], avaliados: [] }
}
