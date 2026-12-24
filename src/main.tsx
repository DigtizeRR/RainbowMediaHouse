import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/nav.css'
import './styles/hero.css'
import './styles/sections.css'
import './styles/pages.css'
import './styles/motion.css'
import App from './App.tsx'
import type { View } from './site/view.ts'

const view = JSON.parse(document.getElementById('view')!.textContent) as View

hydrateRoot(
  document.getElementById('root')!,
  <StrictMode>
    <App view={view} />
  </StrictMode>,
)
