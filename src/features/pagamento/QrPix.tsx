/** QR Code ilustrativo: não leva a nenhum pagamento de verdade. */
export default function QrPix() {
  const n = 25
  const canto = (r: number, c: number) => (r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8)
  const pontos = Array.from({ length: n * n }, (_, i) => [Math.floor(i / n), i % n]).filter(([r, c]) => !canto(r, c) && (r * 31 + c * 17 + r * c * 7) % 5 < 2)
  return (
    <svg viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" role="img" aria-label="QR Code de demonstração" style={{ width: 'min(15rem, 60vw)', display: 'block' }}>
      <rect width={n} height={n} fill="#fff" />
      {pontos.map(([r, c]) => <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" />)}
      {[[0, 0], [n - 7, 0], [0, n - 7]].map(([x, y]) => <path key={`${x}-${y}`} fillRule="evenodd" d={`M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}h5v5h-5zM${x + 2} ${y + 2}h3v3h-3z`} />)}
    </svg>
  )
}
