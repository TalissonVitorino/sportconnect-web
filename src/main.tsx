import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/tokens.css'
import './styles/global.css'
import App from './App'
import { StoreProvider } from './state/StoreProvider'
import PortaoDemo from './features/demo/PortaoDemo'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <StoreProvider>
        <PortaoDemo>
          <App />
        </PortaoDemo>
      </StoreProvider>
    </BrowserRouter>
  </StrictMode>,
)
