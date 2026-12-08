import { useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import type { Arena } from '../../data/types'
import { useStore } from '../../state/context'
import { quadrasDa } from '../../lib/agenda'
import { chavePixValida } from '../../lib/card'
import { soDigitos, telefone } from '../../lib/phone'
import Button from '../../design-system/Button/Button'
import Icon from '../../design-system/Icon'
import { Actions, Chips, Field } from '../../design-system/ui/ui'
import { arenaIdDe } from './useArena'
import styles from './MinhaArena.module.css'

const COMODIDADES = ['Vestiário', 'Estacionamento', 'Bar e lanchonete', 'Iluminação noturna', 'Duchas', 'Bebedouro', 'Arquibancada', 'Aluguel de raquetes']
const VAZIA = {
  nome: '', documento: '', rua: '', numero: '', bairro: '', cep: '', telefone: '', descricao: '', horario: '', comodidades: [] as string[],
}

function Etapa({ n, titulo, pronta, children }: { n: number; titulo: string; pronta: boolean; children: ReactNode }) {
  return (
    <li className={styles.step}>
      <div className={styles.between}>
        <h2>{n}. {titulo}</h2>
        <span className="sc-meta"><Icon name={pronta ? 'check_circle' : 'radio_button_unchecked'} size={22} fill={pronta} />{pronta ? 'Concluída' : 'Pendente'}</span>
      </div>
      {children}
    </li>
  )
}

export default function CadastroScreen() {
  const { s, eu, mudar, avisar } = useStore()
  const navigate = useNavigate()
  const arena = useOutletContext<Arena | undefined>()
  const id = arenaIdDe(eu!.id)
  const [f, setF] = useState(() => ({ ...VAZIA, ...arena }))
  const [pix, setPix] = useState(arena?.chavePix ?? '')
  const [tentou, setTentou] = useState(false)
  const [erroPix, setErroPix] = useState(false)

  const n = (t: string) => t.replace(/\D/g, '').length
  const erros = {
    nome: !f.nome.trim() && 'Informe o nome da arena.',
    documento: ![11, 14].includes(n(f.documento)) && 'CPF ou CNPJ incompleto.',
    rua: !f.rua.trim() && 'Informe a rua.',
    numero: !f.numero.trim() && 'Informe o número.',
    bairro: !f.bairro.trim() && 'Informe o bairro.',
    cep: n(f.cep) !== 8 && 'CEP incompleto.',
    telefone: n(f.telefone) < 10 && 'Telefone incompleto.',
    horario: !f.horario.trim() && 'Informe o horário. Exemplo: seg a sáb, das 7h às 23h.',
  }
  const quadras = quadrasDa(s, id)
  const etapas = [!!arena, quadras.length > 0, quadras.length > 0 && quadras.every((q) => q.grade.dias.length > 0 && q.preco > 0), !!arena?.chavePix]
  const prontas = etapas.filter(Boolean).length

  const campo = (k: Exclude<keyof typeof VAZIA, 'comodidades'>, label: string) => ({
    label, value: f[k], onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }),
    error: tentou && k in erros && erros[k as keyof typeof erros],
  })
  const gravar = (dados: Partial<Arena>) => mudar((x) => ({ ...x, arenas: x.arenas.map((a) => (a.id === id ? { ...a, ...dados } : a)) }))

  function salvar(e: FormEvent) {
    e.preventDefault()
    setTentou(true)
    if (Object.values(erros).some(Boolean)) return avisar('Confira os campos marcados.')
    const vizinha = s.arenas.find((a) => a.id !== id && a.bairro.toLowerCase() === f.bairro.trim().toLowerCase())
    if (arena) gravar(Object.fromEntries(Object.keys(VAZIA).map((k) => [k, f[k as keyof typeof VAZIA]])))
    else {
      // Sem serviço de endereços na demonstração: usa a posição do bairro ou o centro de São Paulo.
      const nova: Arena = {
        ...f, id, lat: (vizinha?.lat ?? -23.5505) + 0.002, lng: vizinha?.lng ?? -46.6333, nota: 0, avaliacoes: 0, plano: 'basico',
        holdHoras: 12, cancelHoras: 24, publicada: false, chavePix: '', fotos: [],
      }
      mudar((x) => ({ ...x, arenas: [...x.arenas, nova] }))
    }
    avisar('Dados da arena salvos.')
  }
  function salvarPix(e: FormEvent) {
    e.preventDefault()
    setErroPix(!chavePixValida(pix))
    if (!chavePixValida(pix)) return
    gravar({ chavePix: pix.trim() })
    avisar('Chave Pix salva.')
  }

  return (
    <>
      <h1>{arena?.publicada ? 'Dados da arena' : 'Cadastre sua arena'}</h1>
      <p className={styles.tip}>{prontas} de 4 etapas concluídas</p>
      <ol className={styles.steps}>
        <Etapa n={1} titulo="Dados da arena" pronta={etapas[0]}>
          <form className={styles.fields} onSubmit={salvar} noValidate>
            <Field {...campo('nome', 'Nome da arena')} maxLength={60} />
            <Field {...campo('documento', 'CPF ou CNPJ')} inputMode="numeric" maxLength={18} />
            <Field {...campo('rua', 'Rua ou avenida')} />
            <Field {...campo('numero', 'Número')} maxLength={10} />
            <Field {...campo('bairro', 'Bairro')} />
            <Field {...campo('cep', 'CEP')} inputMode="numeric" maxLength={9} />
            <Field {...campo('telefone', 'Telefone')} type="tel" onChange={(e) => setF({ ...f, telefone: telefone(soDigitos(e.target.value)) })} />
            <Field {...campo('horario', 'Horário de funcionamento')} placeholder="Ex.: Seg a sáb, das 7h às 23h" />
            <div className={styles.full}><Field {...campo('descricao', 'Descrição (opcional)')} maxLength={200} /></div>
            <div className={styles.full}>
              <Chips label="Estrutura" options={COMODIDADES.map((c) => ({ id: c, nome: c }))} value={f.comodidades} onChange={(c) => setF({ ...f, comodidades: f.comodidades.includes(c) ? f.comodidades.filter((x) => x !== c) : [...f.comodidades, c] })} />
            </div>
            <Actions><Button type="submit">Salvar dados</Button></Actions>
          </form>
        </Etapa>
        {arena && (
          <>
            <Etapa n={2} titulo="Quadras" pronta={etapas[1]}>
              <p>{quadras.length ? quadras.map((q) => q.nome).join(', ') : 'Cadastre ao menos uma quadra com esportes e preço.'}</p>
              <Actions><Button variant="outline" to={quadras.length ? '/minha-arena/quadras' : '/minha-arena/quadras/nova'}>{quadras.length ? 'Ver quadras' : 'Adicionar quadra'}</Button></Actions>
            </Etapa>
            <Etapa n={3} titulo="Horários e preços" pronta={etapas[2]}>
              <p>{etapas[2] ? 'Todas as quadras têm dias, horários e preços.' : 'Defina os dias, os horários e os preços de cada quadra.'}</p>
            </Etapa>
            <Etapa n={4} titulo="Conta para receber" pronta={etapas[3]}>
              <form className="sc-form" onSubmit={salvarPix} noValidate>
                <Field label="Chave Pix" value={pix} onChange={(e) => setPix(e.target.value)} hint="CPF, CNPJ, e-mail, celular com +55 ou chave aleatória. Use uma chave fictícia." error={erroPix && 'Essa chave não parece completa. Confira e tente de novo.'} />
                <Actions><Button type="submit">Salvar chave</Button></Actions>
              </form>
            </Etapa>
          </>
        )}
      </ol>
      {arena && !arena.publicada && (
        <div className={styles.top}>
          {prontas < 4 && <p className={styles.tip}>Conclua as 4 etapas para publicar.</p>}
          <Actions><Button variant="bright" disabled={prontas < 4} onClick={() => { gravar({ publicada: true }); avisar('Sua arena já aparece na busca.'); navigate('/minha-arena') }}>Publicar arena</Button></Actions>
        </div>
      )}
    </>
  )
}
