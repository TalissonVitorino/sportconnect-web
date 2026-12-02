import { Routes, Route } from 'react-router-dom'
import BottomNav from './design-system/BottomNav/BottomNav'
import HomeScreen from './features/home/HomeScreen'
import ExploreScreen from './features/explore/ExploreScreen'
import ArenaScreen from './features/arena/ArenaScreen'
import CreateGameScreen from './features/creategame/CreateGameScreen'
import GameScreen from './features/game/GameScreen'
import PaymentScreen from './features/payment/PaymentScreen'
import ConfirmedScreen from './features/confirmed/ConfirmedScreen'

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
          <Route path="/buscar" element={<ExploreScreen />} />
          <Route path="/arena/:id" element={<ArenaScreen />} />
          <Route path="/criar" element={<CreateGameScreen />} />
          <Route path="/jogo/:id" element={<GameScreen />} />
          <Route path="/pagar/:id" element={<PaymentScreen />} />
          <Route path="/confirmado/:id" element={<ConfirmedScreen />} />
          <Route path="/jogos" element={<Stub title="Meus jogos" />} />
          <Route path="/perfil" element={<Stub title="Perfil" />} />
          <Route path="*" element={<Stub title="SportConnect" />} />
        </Routes>
      </div>
      <BottomNav />
    </div>
  )
}
