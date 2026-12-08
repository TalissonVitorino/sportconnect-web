import { useEffect, useRef } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { useStore } from './state/context'
import { useLembretes } from './state/useLembretes'
import Offline from './layout/Offline'
import SiteHeader from './layout/SiteHeader'
import SiteFooter from './layout/SiteFooter'
import { Empty } from './design-system/ui/ui'
import HomeScreen from './features/home/HomeScreen'
import ExploreScreen from './features/explore/ExploreScreen'
import ArenaScreen from './features/arena/ArenaScreen'
import QuadraScreen from './features/arena/QuadraScreen'
import CriarScreen from './features/criar/CriarScreen'
import JogoScreen from './features/jogo/JogoScreen'
import MeusJogosScreen from './features/jogo/MeusJogosScreen'
import ConvidarScreen from './features/jogo/ConvidarScreen'
import ConviteScreen from './features/jogo/ConviteScreen'
import ResolverScreen from './features/jogo/ResolverScreen'
import PagarScreen from './features/pagamento/PagarScreen'
import ConfirmadoScreen from './features/pagamento/ConfirmadoScreen'
import EntrarScreen from './features/conta/EntrarScreen'
import BoasVindasScreen from './features/conta/BoasVindasScreen'
import PerfilScreen from './features/conta/PerfilScreen'
import EditarPerfilScreen from './features/conta/EditarPerfilScreen'
import { PagamentosScreen, ReciboScreen } from './features/conta/PagamentosScreens'
import { AjudaScreen, AvisosScreen, CartoesScreen, ExcluirContaScreen, LegalScreen, MeusEsportesScreen, PrivacidadeDadosScreen } from './features/conta/ContaScreens'
import MinhaArena from './features/minha-arena/MinhaArena'
import PainelScreen from './features/minha-arena/PainelScreen'
import AgendaScreen from './features/minha-arena/AgendaScreen'
import ReservaScreen from './features/minha-arena/ReservaScreen'
import QuadrasScreen from './features/minha-arena/QuadrasScreen'
import EditarQuadraScreen from './features/minha-arena/EditarQuadraScreen'
import RepassesScreen from './features/minha-arena/RepassesScreen'
import { RegrasScreen, RelatoriosScreen } from './features/minha-arena/GestaoScreens'
import CadastroScreen from './features/minha-arena/CadastroScreen'

/** Páginas que precisam de login: entra e volta para onde estava. */
function ComLogin() {
  const { eu } = useStore()
  const { pathname, search } = useLocation()
  return eu ? <Outlet /> : <Navigate to={`/entrar?voltar=${encodeURIComponent(pathname + search)}`} replace />
}

export default function App() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const anterior = useRef(pathname)
  useLembretes()

  // Ao trocar de página: volta ao topo e leva o foco para o conteúdo.
  useEffect(() => {
    if (anterior.current === pathname) return
    anterior.current = pathname
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="sc-site">
      <a className="sc-skip" href="#conteudo">Ir para o conteúdo</a>
      <SiteHeader />
      <Offline />
      <main id="conteudo" className="sc-main" ref={main} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/buscar" element={<ExploreScreen />} />
          <Route path="/arena/:id" element={<ArenaScreen />} />
          <Route path="/quadra/:id" element={<QuadraScreen />} />
          <Route path="/criar" element={<CriarScreen />} />
          <Route path="/jogo/:id" element={<JogoScreen />} />
          <Route path="/convite/:codigo" element={<ConviteScreen />} />
          <Route path="/entrar" element={<EntrarScreen />} />
          <Route path="/boas-vindas" element={<BoasVindasScreen />} />
          <Route path="/ajuda" element={<AjudaScreen />} />
          <Route path="/termos" element={<LegalScreen doc="termos" />} />
          <Route path="/privacidade" element={<LegalScreen doc="privacidade" />} />
          <Route element={<ComLogin />}>
            <Route path="/jogos" element={<MeusJogosScreen />} />
            <Route path="/jogo/:id/convidar" element={<ConvidarScreen />} />
            <Route path="/jogo/:id/resolver" element={<ResolverScreen />} />
            <Route path="/pagar/:id" element={<PagarScreen />} />
            <Route path="/confirmado/:id" element={<ConfirmadoScreen />} />
            <Route path="/avisos" element={<AvisosScreen />} />
            <Route path="/perfil" element={<PerfilScreen />} />
            <Route path="/perfil/editar" element={<EditarPerfilScreen />} />
            <Route path="/perfil/esportes" element={<MeusEsportesScreen />} />
            <Route path="/perfil/pagamentos" element={<PagamentosScreen />} />
            <Route path="/perfil/recibo/:jogoId/:cotaId" element={<ReciboScreen />} />
            <Route path="/perfil/cartoes" element={<CartoesScreen />} />
            <Route path="/perfil/privacidade" element={<PrivacidadeDadosScreen />} />
            <Route path="/perfil/excluir" element={<ExcluirContaScreen />} />
            <Route path="/minha-arena" element={<MinhaArena />}>
              <Route index element={<PainelScreen />} />
              <Route path="agenda" element={<AgendaScreen />} />
              <Route path="reserva/:id" element={<ReservaScreen />} />
              <Route path="quadras" element={<QuadrasScreen />} />
              <Route path="quadras/:id" element={<EditarQuadraScreen />} />
              <Route path="repasses" element={<RepassesScreen />} />
              <Route path="relatorios" element={<RelatoriosScreen />} />
              <Route path="regras" element={<RegrasScreen />} />
              <Route path="cadastro" element={<CadastroScreen />} />
            </Route>
          </Route>
          <Route
            path="*"
            element={<div className="sc-container sc-page"><Empty title="Página não encontrada" action={{ label: 'Ir para o início', to: '/' }}>Confira o endereço ou use o menu para continuar.</Empty></div>}
          />
        </Routes>
      </main>
      <SiteFooter />
    </div>
  )
}
