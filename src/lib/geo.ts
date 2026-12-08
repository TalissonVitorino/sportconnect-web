/** Av. Paulista: ponto de partida de quem não informou onde está. */
const CENTRO = { lat: -23.5614, lng: -46.6559 }

export function distancia(a: { lat: number; lng: number } = CENTRO, b: { lat: number; lng: number }) {
  const r = Math.PI / 180
  const h =
    Math.sin(((b.lat - a.lat) * r) / 2) ** 2 +
    Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}
