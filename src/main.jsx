import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

import './styles/tokens.css'
import './styles/base.css'
import './styles/background.css'
import './styles/nav.css'
import './styles/hero.css'
import './styles/about.css'
import './styles/work.css'
import './styles/craft.css'
import './styles/contact.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
