import { SPORT_LIST } from '../../data/sports'
import { useStore } from '../../state/context'
import { Chips } from '../../design-system/ui/ui'

export default function Esportes() {
  const { s, mudar } = useStore()
  return (
    <Chips
      label="Esportes" value={s.esportes} options={SPORT_LIST}
      onChange={(id) => mudar((x) => ({ ...x, esportes: x.esportes.includes(id) ? x.esportes.filter((e) => e !== id) : [...x.esportes, id] }))}
    />
  )
}
