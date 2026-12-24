import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/styles/fonts.css'
import '../src/styles/tokens.css'
import './admin.css'
import { Admin } from './Admin.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Admin />
  </StrictMode>,
)
