import { Routes, Route } from 'react-router-dom'
import BottomNav from './design-system/BottomNav/BottomNav'
import HomeScreen from './features/home/HomeScreen'

function Stub({ title }: { title: string }) {
  return (
    <div>
      <h1 style={{ fontSize: 30 }}>{title}</h1>
      <p style={{ marginTop: 12, color: 'var(--sc-on-surface-variant)' }}>Em construção…</p>
    </div>
  )
}

export default function App() {
  return (
    <div className="sc-app">
      <div className="sc-app__content">
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/jogos" element={<Stub title="Meus jogos" />} />
          <Route path="/buscar" element={<Stub title="Buscar quadra" />} />
          <Route path="/perfil" element={<Stub title="Perfil" />} />
          <Route path="/arena/:id" element={<Stub title="Arena" />} />
          <Route path="/criar" element={<Stub title="Criar jogo" />} />
          <Route path="/jogo/:id" element={<Stub title="Jogo" />} />
          <Route path="/pagar/:id" element={<Stub title="Pagar cota" />} />
          <Route path="/confirmado/:id" element={<Stub title="Fechou!" />} />
          <Route path="*" element={<Stub title="SportConnect" />} />
        </Routes>
      </div>
      <BottomNav />
    </div>
  )
}
