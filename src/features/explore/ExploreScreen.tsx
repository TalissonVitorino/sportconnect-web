import { lazy, Suspense } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { Arena, Quadra, Slot } from '../../data/types'
import { SPORT_LIST, SPORTS } from '../../data/sports'
import { useStore } from '../../state/context'
import { slotsDoDia } from '../../lib/agenda'
import { deIso, diaRelativo, hora, inicioDoDia, iso, somaDias } from '../../lib/dates'
import { distancia } from '../../lib/geo'
import { formatBRL } from '../../lib/money'
import { participa, pendentes } from '../../lib/rules'
import CourtGraphic from '../../design-system/CourtGraphic/CourtGraphic'
import GameCard from '../../design-system/GameCard/GameCard'
import { Check, Chips, Empty, Field, Select } from '../../design-system/ui/ui'
import styles from './ExploreScreen.module.css'

const Mapa = lazy(() => import('./Mapa'))

/** Minúsculas e sem acento, para "butanta" achar "Butantã". */
const normalizar = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
const PERIODOS: Record<string, [number, number]> = { manha: [0, 12], tarde: [12, 18], noite: [18, 24] }

type Resultado = { quadra: Quadra; arena: Arena; livres: Slot[]; km: number }

function CourtResult({ r: { quadra: q, arena, livres, km }, dia }: { r: Resultado; dia: string }) {
  const vagas = SPORTS[q.esportes[0].id].padrao
  return (
    <article className={styles.card}>
      <Link to={`/arena/${arena.id}`} className={styles.photo} tabIndex={-1} aria-hidden="true">
        {arena.fotos[0] ? <img src={arena.fotos[0]} alt="" /> : <CourtGraphic sportId={q.esportes[0].id} height="100%" />}
      </Link>
      <div className={styles.body}>
        <h3><Link to={`/arena/${arena.id}`}>{arena.nome}</Link></h3>
        <p className="sc-muted">{q.nome}, {q.coberta ? 'coberta' : 'descoberta'}, a {km.toFixed(1).replace('.', ',')} km</p>
        <p className="sc-muted">{q.esportes.map((e) => SPORTS[e.id].nome).join(', ')}</p>
        <p className={styles.price}>
          <span className="sc-num">{formatBRL(q.preco)}</span> por hora
          <span className="sc-muted">{formatBRL(Math.floor(q.preco / vagas))} por pessoa, com {vagas} vagas</span>
        </p>
        <div className={styles.slots}>
          {livres.slice(0, 3).map((x) => <Link key={x.id} to={`/criar?slot=${x.id}`} aria-label={`Reservar às ${hora(x.inicio)}`}>{hora(x.inicio)}</Link>)}
          <Link to={`/quadra/${q.id}?dia=${dia}`}>Ver todos</Link>
        </div>
      </div>
    </article>
  )
}

export default function ExploreScreen() {
  const { s, eu, agora } = useStore()
  const [params, setParams] = useSearchParams()
  const v = (k: string) => params.get(k) ?? ''
  const set = (k: string, valor: string) => {
    const next = new URLSearchParams(params)
    if (valor) next.set(k, valor)
    else next.delete(k)
    setParams(next, { replace: true })
  }

  const dia = deIso(v('dia'), agora)
  const faixa = PERIODOS[v('periodo')]
  const q = normalizar(v('q'))

  const resultados = s.quadras
    .map((quadra): Resultado => {
      const arena = s.arenas.find((a) => a.id === quadra.arenaId)!
      return {
        quadra, arena, km: distancia(s.origem, arena),
        livres: slotsDoDia(s, quadra, dia).filter((x) => {
          const h = new Date(x.inicio).getHours()
          return x.estado === 'livre' && x.inicio > agora && (!faixa || (h >= faixa[0] && h < faixa[1]))
        }),
      }
    })
    .filter((r) =>
      r.arena.publicada && r.livres.length > 0 &&
      normalizar(`${r.arena.nome} ${r.arena.bairro} São Paulo`).includes(q) &&
      (!v('esporte') || r.quadra.esportes.some((e) => e.id === v('esporte'))) &&
      (!v('preco') || r.quadra.preco <= +v('preco') * 100) &&
      (!v('coberta') || r.quadra.coberta))
    .sort((a, b) => {
      const favorita = (r: Resultado) => +r.quadra.esportes.some((e) => s.esportes.includes(e.id))
      return favorita(b) - favorita(a) || (v('ordem') === 'preco' ? a.quadra.preco - b.quadra.preco : a.km - b.km)
    })

  const jogos = s.jogos
    .filter((j) =>
      j.aberto && j.status === 'aguardando' && !j.resolvendo && pendentes(j).length > 0 && !participa(j, eu?.id) &&
      (!v('esporte') || j.esporte === v('esporte')) &&
      normalizar(`${j.titulo} ${s.arenas.find((a) => a.id === j.arenaId)?.nome}`).includes(q))
    .sort((a, b) => a.inicio - b.inicio)

  const verJogos = v('ver') === 'jogos'
  const arenas = [...new Map(resultados.map((r) => [r.arena.id, r])).values()]
  const limpar = () => setParams(verJogos ? { ver: 'jogos' } : {}, { replace: true })

  return (
    <div className="sc-container sc-page">
      <h1>{verJogos ? 'Jogos com vaga' : 'Buscar quadra'}</h1>
      <div className={styles.filters}>
        <Chips label="O que procurar" value={verJogos ? 'jogos' : ''} onChange={(x) => set('ver', x)} options={[{ id: '', nome: 'Quadras' }, { id: 'jogos', nome: 'Jogos com vaga' }]} />
        <div className={styles.grid}>
          <Field label="Local" type="search" placeholder="Arena ou bairro" value={v('q')} onChange={(e) => set('q', e.target.value)} />
          <Select label="Esporte" value={v('esporte')} onChange={(x) => set('esporte', x)} options={[['', 'Todos'], ...SPORT_LIST.map((x): [string, string] => [x.id, x.nome])]} />
          {!verJogos && (
            <>
              <Select label="Dia" value={iso(dia)} onChange={(x) => set('dia', x)} options={Array.from({ length: 7 }, (_, i) => {
                const d = somaDias(inicioDoDia(agora), i)
                return [iso(d), diaRelativo(d, agora)]
              })} />
              <Select label="Horário" value={v('periodo')} onChange={(x) => set('periodo', x)} options={[['', 'Qualquer'], ['manha', 'Manhã'], ['tarde', 'Tarde'], ['noite', 'Noite']]} />
              <Select label="Preço por hora" value={v('preco')} onChange={(x) => set('preco', x)} options={[['', 'Qualquer'], ['130', 'Até R$ 130'], ['200', 'Até R$ 200'], ['300', 'Até R$ 300']]} />
              <Select label="Ordenar por" value={v('ordem')} onChange={(x) => set('ordem', x)} options={[['', 'Mais perto'], ['preco', 'Menor preço']]} />
            </>
          )}
        </div>
        {!verJogos && <Check checked={!!v('coberta')} onChange={(x) => set('coberta', x ? '1' : '')}>Só quadra coberta</Check>}
      </div>

      {verJogos ? (
        jogos.length ? (
          <div className="sc-grid sc-games">{jogos.map((j) => <GameCard key={j.id} jogo={j} />)}</div>
        ) : (
          <Empty title="Nenhum jogo com vaga por perto" action={{ label: 'Criar jogo', to: '/criar' }}>Que tal criar um e abrir vagas pra quem quiser jogar?</Empty>
        )
      ) : (
        <>
          <div className={styles.head}>
            <h2 role="status">{resultados.length === 1 ? '1 quadra livre' : `${resultados.length} quadras livres`} {diaRelativo(dia, agora)}</h2>
            <Chips label="Forma de ver" value={v('mapa')} onChange={(x) => set('mapa', x)} options={[{ id: '', nome: 'Lista', icon: 'view_list' }, { id: '1', nome: 'Mapa', icon: 'map' }]} />
          </div>
          {!resultados.length ? (
            <Empty title="Nenhuma quadra livre" action={{ label: 'Limpar filtros', onClick: limpar }}>Tente outro dia ou horário, ou tire alguns filtros.</Empty>
          ) : v('mapa') ? (
            <Suspense fallback={<p>Carregando mapa…</p>}>
              <Mapa pontos={arenas.map((r) => ({ id: r.arena.id, nome: r.arena.nome, lat: r.arena.lat, lng: r.arena.lng, preco: formatBRL(r.quadra.preco) }))} />
            </Suspense>
          ) : (
            <div className="sc-grid">{resultados.map((r) => <CourtResult key={r.quadra.id} r={r} dia={iso(dia)} />)}</div>
          )}
        </>
      )}
    </div>
  )
}
