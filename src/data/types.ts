export type SportId =
  | 'society' | 'futsal' | 'volei' | 'voleipraia' | 'futevolei'
  | 'beachtennis' | 'padel' | 'tenis' | 'basquete' | 'handebol'

export type Sport = {
  id: SportId
  nome: string
  icon: string // nome do Material Symbol
  /** Vagas: mínimo, máximo e sugestão. */
  min: number
  max: number
  padrao: number
}

/** Valores em dinheiro são centavos inteiros; datas são milissegundos. */
export type TipoQuadra = 'society' | 'poli' | 'areia' | 'padel' | 'saibro' | 'rapido'

/** Funcionamento da quadra. Dias: 0 = domingo. Horas cheias. */
export type Grade = {
  dias: number[]
  abre: number
  fecha: number
  duracao: 60 | 90
  picoInicio: number
  picoFim: number
}

export type Quadra = {
  id: string
  arenaId: string
  nome: string
  tipo: TipoQuadra
  piso: string
  coberta: boolean
  esportes: { id: SportId; cap: number }[]
  preco: number
  precoPico: number
  grade: Grade
}

export type Arena = {
  id: string
  nome: string
  documento: string
  rua: string
  numero: string
  bairro: string
  cep: string
  lat: number
  lng: number
  telefone: string
  descricao: string
  comodidades: string[]
  nota: number
  avaliacoes: number
  plano: 'basico' | 'pro'
  /** Por quantas horas o horário fica pré-reservado. */
  holdHoras: number
  /** Até quantas horas antes o organizador cancela sem custo. */
  cancelHoras: number
  publicada: boolean
  horario: string
  chavePix: string
  fotos: string[]
}

export type Slot = {
  id: string
  quadraId: string
  inicio: number
  fim: number
  preco: number
  estado: 'livre' | 'prereservado' | 'reservado' | 'bloqueado'
  jogoId?: string
  /** Motivo do bloqueio ou tipo de reserva feita fora do site. */
  nota?: string
}

export type Metodo = 'pix' | 'cartao'
export type Regra = 'cobre' | 'cancela' | 'divide'
export type Pessoa = { id: string; nome: string }

export type Cota = {
  id: string
  valor: number
  taxa: number
  complemento?: boolean
  status: 'pendente' | 'paga' | 'reembolsada' | 'expirada'
  pessoaId?: string
  nome?: string
  organizador?: boolean
  pagaEm?: number
  metodo?: Metodo
  /** Paga pelo organizador no lugar de outra pessoa. */
  coberta?: boolean
  /** Vaga oferecida à lista de espera. */
  oferecida?: boolean
  reembolso?: { valor: number; em: number; falhou?: boolean }
}

export type JogoStatus = 'rascunho' | 'aguardando' | 'confirmado' | 'cancelado' | 'expirado'

export type Jogo = {
  id: string
  codigo: string
  titulo: string
  organizadorId: string
  organizadorNome: string
  esporte: SportId
  arenaId: string
  quadraId: string
  slotId: string
  inicio: number
  fim: number
  vagas: number
  total: number
  regra: Regra
  /** Como o organizador garante o que faltar (só na regra "cobre"). */
  garantia?: Metodo
  /** Limite do valor extra por pessoa, em % da cota (só na regra "divide"). */
  teto: number
  /** Perto demais do jogo para ratear: o organizador paga tudo. */
  integral?: boolean
  aberto: boolean
  obs?: string
  status: JogoStatus
  /** Prazo acabou e a regra de falta de pagamento está sendo resolvida. */
  resolvendo?: boolean
  holdHoras: number
  prazoCotas?: number
  prazoHold?: number
  cotas: Cota[]
  fila: Pessoa[]
  criadoEm: number
  confirmadoEm?: number
  encerradoEm?: number
  motivo?: string
}

export type Usuario = Pessoa & {
  celular: string
  email: string
  foto?: string
  marketing: boolean
}

export type Cartao = { id: string; bandeira: string; final: string; validade: string }

export type Repasse = {
  id: string
  jogoId?: string
  data: number
  descricao: string
  bruto: number
  taxa: number
  liquido: number
  status: 'programado' | 'pago' | 'retido'
}

export type State = {
  semeadoEm: number
  usuarioId: string | null
  usuarios: Usuario[]
  arenas: Arena[]
  quadras: Quadra[]
  jogos: Jogo[]
  /** Texto = bloqueado pela arena; vazio = liberado pela arena. */
  bloqueios: Record<string, string>
  avisosLidos: string[]
  avaliados: string[]
  esportes: SportId[]
  origem?: { lat: number; lng: number; nome: string }
  cartoes: Cartao[]
  lembretes?: boolean
}
