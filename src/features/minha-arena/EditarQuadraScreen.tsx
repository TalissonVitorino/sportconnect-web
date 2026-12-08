import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { Grade, Quadra, SportId, TipoQuadra } from '../../data/types'
import { GRADE_PADRAO } from '../../data/seed'
import { SPORT_LIST, SPORTS } from '../../data/sports'
import { useStore } from '../../state/context'
import { acharSlot, noPico, slotsDoDia } from '../../lib/agenda'
import { inicioDoDia, iso, somaDias } from '../../lib/dates'
import ScreenHeader from '../../design-system/ScreenHeader/ScreenHeader'
import Button from '../../design-system/Button/Button'
import { Actions, Check, Chips, Empty, Field, Notice, Select, Stepper } from '../../design-system/ui/ui'
import { useArena } from './useArena'
import { TIPOS } from './tipos'
import styles from './MinhaArena.module.css'

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].map((nome, id) => ({ id, nome }))
const horas = (de: number, ate: number) => Array.from({ length: ate - de + 1 }, (_, i): [string, string] => [String(de + i), `${de + i}h`])

export default function EditarQuadraScreen() {
  const { id } = useParams()
  const { s, agora, mudar, avisar } = useStore()
  const { arena } = useArena()
  const navigate = useNavigate()
  const atual = s.quadras.find((q) => q.id === id && q.arenaId === arena.id)
  const [q, setQ] = useState<Quadra>(() => atual ?? {
    id: `nova-${Date.now()}`, arenaId: arena.id, nome: '', tipo: 'society', piso: 'Grama sintética', coberta: false,
    esportes: [], preco: 0, precoPico: 0, grade: GRADE_PADRAO,
  })
  const [tentou, setTentou] = useState(false)
  if (!atual && id !== 'nova') return <Empty title="Quadra não encontrada" action={{ label: 'Ver quadras', to: '/minha-arena/quadras' }} />

  const g = q.grade
  const muda = (d: Partial<Quadra>) => setQ({ ...q, ...d })
  const grade = (d: Partial<Grade>) => muda({ grade: { ...g, ...d } })
  const depois = { ...s, quadras: [...s.quadras.filter((x) => x.id !== q.id), q] }
  const bloqueioPerdido = Object.entries(s.bloqueios).some(
    ([k, texto]) => texto && k.startsWith(`${q.id}_`) && k.split('_')[1] >= iso(agora) && !acharSlot(depois, k),
  )
  const erros = {
    nome: !q.nome.trim() && 'Informe o nome da quadra.',
    esportes: !q.esportes.length && 'Selecione ao menos um esporte.',
    horas: g.fecha * 60 < g.abre * 60 + g.duracao && 'O fechamento precisa ser depois da abertura.',
    dias: !g.dias.length && 'Escolha ao menos um dia.',
    pico: g.picoFim < g.picoInicio && 'O fim do pico precisa ser depois do início.',
    preco: q.preco <= 0 && 'Informe um preço maior que zero.',
    precoPico: q.precoPico <= 0 && 'Informe um preço maior que zero.',
    bloqueio: bloqueioPerdido && 'Há horários bloqueados que não cabem no novo funcionamento. Libere esses horários na agenda antes de mudar.',
  }
  const valido = !Object.values(erros).some(Boolean)
  const total = valido ? Array.from({ length: 14 }, (_, i) => slotsDoDia(depois, q, somaDias(inicioDoDia(agora), i)).length).reduce((a, b) => a + b, 0) : 0

  function salvar(e: FormEvent) {
    e.preventDefault()
    setTentou(true)
    if (!valido) return avisar('Confira os campos marcados.')
    mudar((x) => ({ ...x, quadras: atual ? x.quadras.map((y) => (y.id === q.id ? { ...q, nome: q.nome.trim() } : y)) : [...x.quadras, { ...q, nome: q.nome.trim() }] }))
    avisar(arena.publicada ? 'Quadra salva. Os horários já aparecem para os atletas.' : 'Quadra salva.')
    navigate('/minha-arena/quadras', { replace: true })
  }
  const esporte = (e: SportId) =>
    muda({ esportes: q.esportes.some((x) => x.id === e) ? q.esportes.filter((x) => x.id !== e) : [...q.esportes, { id: e, cap: SPORTS[e].max }] })
  const reais = (t: string) => Number(t.replace(/\D/g, '').slice(0, 5)) * 100
  const aviso = (t: string | false) => tentou && t && <p className={styles.error}>{t}</p>

  return (
    <form onSubmit={salvar} noValidate>
      <ScreenHeader title={atual ? atual.nome : 'Nova quadra'} back="/minha-arena/quadras" />
      <div className={styles.editor}>
        <section className="sc-form">
          <h2>Quadra</h2>
          <Field label="Nome da quadra" maxLength={40} value={q.nome} onChange={(e) => muda({ nome: e.target.value })} error={tentou && erros.nome} />
          <Select label="Tipo de quadra" value={q.tipo} onChange={(v) => muda({ tipo: v as TipoQuadra })} options={Object.entries(TIPOS)} />
          <Field label="Piso" maxLength={40} value={q.piso} onChange={(e) => muda({ piso: e.target.value })} />
          <Check checked={q.coberta} onChange={(v) => muda({ coberta: v })}>Quadra coberta</Check>
          <div className="sc-stack">
            <h3>Esportes nesta quadra</h3>
            <Chips label="Esportes nesta quadra" options={SPORT_LIST} value={q.esportes.map((e) => e.id)} onChange={esporte} />
            {aviso(erros.esportes)}
            {q.esportes.map((e) => (
              <div key={e.id} className={`${styles.between} ${styles.wide}`}>
                <span>Máximo de atletas, {SPORTS[e.id].nome}</span>
                <Stepper label={`Máximo de atletas, ${SPORTS[e.id].nome}`} value={e.cap} min={SPORTS[e.id].min} max={SPORTS[e.id].max} onChange={(cap) => muda({ esportes: q.esportes.map((x) => (x === e ? { ...x, cap } : x)) })} />
              </div>
            ))}
          </div>
        </section>
        <section className="sc-form">
          <h2>Funcionamento</h2>
          <Chips label="Dias de funcionamento" options={DIAS} value={g.dias} onChange={(d) => grade({ dias: g.dias.includes(d) ? g.dias.filter((x) => x !== d) : [...g.dias, d] })} />
          {aviso(erros.dias)}
          <div className="sc-cols">
            <Select label="Abre às" value={String(g.abre)} onChange={(v) => grade({ abre: +v })} options={horas(5, 23)} />
            <Select label="Fecha às" value={String(g.fecha)} onChange={(v) => grade({ fecha: +v })} options={horas(6, 24)} />
            <Select label="Duração" value={String(g.duracao)} onChange={(v) => grade({ duracao: +v as 60 | 90 })} options={[['60', '60 min'], ['90', '90 min']]} />
          </div>
          {aviso(erros.horas)}
          <h2>Preços</h2>
          <div className="sc-cols">
            <Field label="Por hora (R$)" inputMode="numeric" value={q.preco ? q.preco / 100 : ''} onChange={(e) => muda({ preco: reais(e.target.value) })} error={tentou && erros.preco} />
            <Field label="Por hora, no pico (R$)" inputMode="numeric" value={q.precoPico ? q.precoPico / 100 : ''} onChange={(e) => muda({ precoPico: reais(e.target.value) })} error={tentou && erros.precoPico} />
          </div>
          <div className="sc-cols">
            <Select label="Pico começa às" value={String(g.picoInicio)} onChange={(v) => grade({ picoInicio: +v })} options={horas(5, 23)} />
            <Select label="Pico termina às" value={String(g.picoFim)} onChange={(v) => grade({ picoFim: +v })} options={horas(6, 24)} />
          </div>
          {aviso(erros.pico)}
          <p className="sc-muted">O novo preço não muda horários já reservados.</p>
        </section>
      </div>
      {valido && (
        <section className="sc-section">
          <h2>Preço por dia e hora</h2>
          <div className={styles.scroll} tabIndex={0} role="region" aria-label="Preço por dia e hora">
            <table className={styles.heat}>
              <thead><tr><td />{horas(g.abre, g.fecha - 1).map(([h, t]) => <th key={h} scope="col">{t}</th>)}</tr></thead>
              <tbody>
                {DIAS.map((d) => (
                  <tr key={d.id}>
                    <th scope="row">{d.nome}</th>
                    {horas(g.abre, g.fecha - 1).map(([h]) => {
                      const pico = noPico(q, +h)
                      return g.dias.includes(d.id) ? <td key={h} className={pico ? styles.peak : styles.normal}>{(pico ? q.precoPico : q.preco) / 100}</td> : <td key={h} aria-label="Fechado">-</td>
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <div className={styles.top}>
        {tentou && erros.bloqueio && <Notice tone="error" icon="error">{erros.bloqueio}</Notice>}
        {valido && <p className={styles.tip}>{total} horários nos próximos 14 dias.</p>}
        <Actions>
          <Button type="submit">{arena.publicada ? 'Salvar e publicar horários' : 'Salvar quadra'}</Button>
          <Button variant="text" to="/minha-arena/quadras">Cancelar</Button>
        </Actions>
      </div>
    </form>
  )
}
