import { useState, type FormEvent } from 'react'
import { useStore } from '../../state/context'
import Button from '../../design-system/Button/Button'
import Icon from '../../design-system/Icon'
import { Actions, Field } from '../../design-system/ui/ui'
import Esportes from './Esportes'
import styles from './Conta.module.css'

const PASSOS = [
  ['stadium', 'Escolha a quadra', 'Veja os horários livres perto de você e o valor por pessoa.'],
  ['payments', 'Cada um paga a sua parte', 'O valor é dividido entre as vagas. A galera paga pelo link, por Pix ou cartão.'],
  ['check_circle', 'Pagou tudo, fechou!', 'O horário fica pré-reservado enquanto a galera paga. Com tudo pago, o jogo está confirmado.'],
]

export default function BoasVindasScreen() {
  const { s, mudar, avisar } = useStore()
  const [bairro, setBairro] = useState('')
  const salvar = (lat: number, lng: number, nome: string) => {
    mudar((x) => ({ ...x, origem: { lat, lng, nome } }))
    avisar('Pronto! Vamos mostrar primeiro as quadras perto de você.')
  }

  function localizar() {
    if (!navigator.geolocation) return avisar('Este navegador não informa a localização. Digite o bairro.')
    navigator.geolocation.getCurrentPosition(
      (p) => salvar(p.coords.latitude, p.coords.longitude, 'Sua localização'),
      () => avisar('Sem acesso à localização. Digite o bairro.'),
    )
  }
  function porBairro(e: FormEvent) {
    e.preventDefault()
    const limpo = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
    const a = bairro.trim() && s.arenas.find((x) => limpo(x.bairro).includes(limpo(bairro)))
    if (a) salvar(a.lat, a.lng, a.bairro)
    else avisar('Ainda não temos arenas nesse bairro. Tente Pinheiros, Mooca ou Moema.')
  }

  return (
    <div className="sc-container sc-page">
      <h1>Seu jogo, sua quadra, o valor dividido</h1>
      <ol className={styles.how}>
        {PASSOS.map(([icon, titulo, texto]) => (
          <li key={titulo}>
            <Icon name={icon} size={48} />
            <h2>{titulo}</h2>
            <p>{texto}</p>
          </li>
        ))}
      </ol>
      <section className="sc-section">
        <h2>Quais esportes você joga?</h2>
        <Esportes />
      </section>
      <section className="sc-section">
        <h2>Onde você costuma jogar?</h2>
        <form className="sc-form" onSubmit={porBairro}>
          <Field label="Bairro em São Paulo" placeholder="Ex.: Pinheiros" value={bairro} onChange={(e) => setBairro(e.target.value)} hint={s.origem && `Usando agora: ${s.origem.nome}`} />
          <Actions>
            <Button type="submit" variant="outline">Usar este bairro</Button>
            <Button variant="text" icon="my_location" onClick={localizar}>Usar minha localização</Button>
          </Actions>
        </form>
      </section>
      <section className="sc-section">
        <Actions>
          <Button variant="bright" to="/buscar">Buscar quadra</Button>
          <Button variant="text" to="/minha-arena">Tenho uma arena</Button>
        </Actions>
      </section>
    </div>
  )
}
