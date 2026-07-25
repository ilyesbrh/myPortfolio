import { createRoot } from 'react-dom/client'
import App from './App'

import './styles/tokens.css'
import './styles/base.css'
import './styles/app.css'

// Note: intentionally no <StrictMode>. Its double-invoked effects would dispose
// and re-run the GPGPU renderer's GL resources on mount, which the compute
// pipeline can't survive. Everything here is still cleanup-safe in production.
createRoot(document.getElementById('root')).render(<App />)
