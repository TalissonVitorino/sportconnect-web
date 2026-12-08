import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Repasse } from '../../data/types'
import { useStore } from '../../state/context'
import { repassesDa } from '../../lib/agenda'
import { DIA, dataCompleta, diaCurto, diaMes, iso } from '../../lib/dates'
import { formatBRL } from '../../lib/money'
import { baixar } from '../../lib/share'
import Button from '../../design-system/Button/Button'
import { Actions, Chips, Empty, Modal, Notice, Values } from '../../design-system/ui/ui'
import { useArena } from './useArena'
import { proximoRepasse, somaLiquida } from './repasses'
import styles from './MinhaArena.module.css'

const STATUS = { programado: 'Programado', pago: 'Pago', retido: 'Retido' }
const PERIODOS = [{ id: 7, nome: '7 dias' }, { id: 30, nome: '30 dias' }, { id: 90, nome: '90 dias' }, { id: 0, nome: 'Tudo' }]

export default function RepassesScreen() {
  const { s, agora, avisar } = useStore()
  const { arena } = useArena()
  const [periodo, setPeriodo] = useState(30)
  const [detalhe, setDetalhe] = useState<Repasse | null>(null)
  const todos = repassesDa(s, arena, agora)
  // Os programados são futuros e aparecem sempre.
  const lista = todos.filter((r) => !periodo || r.status === 'programado' || r.data >= agora - periodo * DIA)
  const retidos = todos.filter((r) => r.status === 'retido').length
  const proximo = proximoRepasse(todos)

  function exportar() {
    const valor = (c: number) => (c / 100).toFixed(2).replace('.', ',')
    const linhas = [['Data', 'Jogo', 'Bruto', 'Taxa', 'Líquido', 'Status'], ...lista.map((r) => [dataCompleta(r.data), r.descricao, valor(r.bruto), valor(r.taxa), valor(r.liquido), STATUS[r.status]])]
    // O BOM faz o Excel ler os acentos.
    baixar(`repasses-${iso(agora)}.csv`, 'text/csv', `﻿${linhas.map((l) => l.map((c) => `"${c.replace(/"/g, '""')}"`).join(';')).join('\r\n')}`)
    avisar('Extrato exportado.')
  }

  return (
    <>
      <h1>Repasses</h1>
      {retidos > 0 && (
        <div className={styles.banner}>
          <Notice tone="warn" icon="warning">{retidos === 1 ? 'Um repasse está retido.' : `${retidos} repasses estão retidos.`} <Link to="/minha-arena/cadastro">Informe a chave Pix</Link> para receber.</Notice>
        </div>
      )}
      <dl className={styles.figures}>
        <div><dt>Próximo repasse{proximo && `, ${diaCurto(proximo.data)}`}</dt><dd className="sc-num">{proximo ? formatBRL(proximo.total) : 'Nenhum'}</dd></div>
        <div><dt>Previsto no total</dt><dd className="sc-num">{formatBRL(somaLiquida(lista.filter((r) => r.status === 'programado')))}</dd></div>
        <div><dt>Pago no período</dt><dd className="sc-num">{formatBRL(somaLiquida(lista.filter((r) => r.status === 'pago')))}</dd></div>
      </dl>
      <div className={styles.bar}>
        <Chips label="Período" options={PERIODOS} value={periodo} onChange={setPeriodo} />
        {lista.length > 0 && <Button variant="outline" icon="download" onClick={exportar}>Exportar extrato</Button>}
      </div>
      {!lista.length ? <Empty title="Nenhum repasse ainda">O valor de cada jogo é repassado depois que ele acontece, já sem a taxa.</Empty> : (
        <div className={styles.scroll} tabIndex={0} role="region" aria-label="Repasses">
          <table className={styles.table}>
            <thead><tr><th scope="col">Data</th><th scope="col">Jogo</th><th scope="col">Bruto</th><th scope="col">Taxa</th><th scope="col">Líquido</th><th scope="col">Status</th></tr></thead>
            <tbody>
              {lista.map((r) => (
                <tr key={r.id}>
                  <td>{diaMes(r.data)}</td>
                  <td><button type="button" className="sc-link" onClick={() => setDetalhe(r)}>{r.descricao}</button></td>
                  <td>{formatBRL(r.bruto)}</td><td>{formatBRL(r.taxa)}</td><td><strong>{formatBRL(r.liquido)}</strong></td><td>{STATUS[r.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {detalhe && (
        <Modal title="Detalhe do repasse" onClose={() => setDetalhe(null)}>
          <p>{detalhe.descricao}</p>
          <p>{detalhe.status === 'pago' ? 'Pago em' : detalhe.status === 'retido' ? 'Retido desde' : 'Previsto para'} {dataCompleta(detalhe.data)}</p>
          <Values rows={[['Valor da reserva', formatBRL(detalhe.bruto)], ['Taxa SportConnect', `- ${formatBRL(detalhe.taxa)}`]]} total={['Você recebe', formatBRL(detalhe.liquido)]} />
          {detalhe.jogoId && <Actions><Button to={`/minha-arena/reserva/${detalhe.jogoId}`}>Ver reserva</Button></Actions>}
        </Modal>
      )}
    </>
  )
}
