import { useState } from 'react'
import type { SportId } from '../../data/types'
import { SPORT_LIST } from '../../data/sports'
import { useStore } from '../../state/context'
import { diaMes, inicioDoDia, somaDias } from '../../lib/dates'
import { participou, statusDe } from '../../lib/rules'
import GameCard from '../../design-system/GameCard/GameCard'
import Button from '../../design-system/Button/Button'
import { Chips, Empty } from '../../design-system/ui/ui'
import styles from './MeusJogos.module.css'

const segunda = (ms: number) => somaDias(inicioDoDia(ms), -((new Date(ms).getDay() + 6) % 7))

export default function MeusJogosScreen() {
  const { s, eu, agora } = useStore()
  const [aba, setAba] = useState<'proximos' | 'anteriores'>('proximos')
  const [esporte, setEsporte] = useState<SportId | ''>('')
  const meus = s.jogos.filter((j) => participou(j, eu?.id))
  const esportes = SPORT_LIST.filter((x) => meus.some((j) => j.esporte === x.id))
  const passado = (j: (typeof meus)[number]) => ['concluido', 'cancelado', 'expirado'].includes(statusDe(j, agora))
  const lista = meus
    .filter((j) => passado(j) === (aba === 'anteriores') && (!esporte || j.esporte === esporte))
    .sort((a, b) => (aba === 'proximos' ? a.inicio - b.inicio : b.inicio - a.inicio))
  const semanas = [...new Set(lista.map((j) => segunda(j.inicio)))]

  return (
    <div className="sc-container sc-page">
      <h1>Meus jogos</h1>
      <div className={styles.filters}>
        <Chips label="Período" value={aba} onChange={setAba} options={[{ id: 'proximos', nome: 'Próximos' }, { id: 'anteriores', nome: 'Anteriores' }]} />
        {esportes.length > 1 && <Chips label="Esporte" value={esporte} onChange={setEsporte} options={[{ id: '' as const, nome: 'Todos os esportes' }, ...esportes]} />}
      </div>
      {!lista.length && <Empty title="Nenhum jogo por aqui" action={{ label: 'Criar jogo', to: '/criar' }}>Crie um jogo e mande o link pra galera, ou procure um jogo com vaga.</Empty>}
      {semanas.map((sem) => (
        <section key={sem} className="sc-section">
          <h2>Semana de {diaMes(sem)}</h2>
          <div className="sc-grid sc-games">
            {lista.filter((j) => segunda(j.inicio) === sem).map((j) => (
              <div key={j.id} className={styles.item}>
                <GameCard jogo={j} />
                {aba === 'anteriores' && j.organizadorId === eu?.id && <Button variant="text" icon="replay" to={`/quadra/${j.quadraId}`}>Repetir este jogo</Button>}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
