import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import styles from './Mapa.module.css'

type Ponto = { id: string; nome: string; lat: number; lng: number; preco: string }

export default function Mapa({ pontos }: { pontos: Ponto[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const chave = JSON.stringify(pontos)

  useEffect(() => {
    const lista: Ponto[] = JSON.parse(chave)
    const mapa = L.map(ref.current!, { scrollWheelZoom: false })
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(mapa)
    for (const p of lista) {
      const rotulo = document.createElement('span')
      rotulo.textContent = p.preco
      L.marker([p.lat, p.lng], { icon: L.divIcon({ className: styles.pin, html: rotulo, iconSize: [96, 36], iconAnchor: [48, 36] }), title: p.nome, alt: p.nome })
        .on('click', () => navigate(`/arena/${p.id}`))
        .bindTooltip(p.nome, { direction: 'top', offset: [0, -36] })
        .addTo(mapa)
    }
    mapa.fitBounds(L.latLngBounds(lista.map((p) => [p.lat, p.lng])), { padding: [60, 60], maxZoom: 15 })
    return () => void mapa.remove()
  }, [chave, navigate])

  return <div ref={ref} className={styles.map} aria-label="Mapa das arenas" />
}
