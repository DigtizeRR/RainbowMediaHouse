import { useRef } from 'react'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { usePageHidden } from './hooks/usePageHidden'
import { usePointerFx } from './hooks/usePointerFx'
import { About } from './pages/About'
import { Blog } from './pages/Blog'
import { ClientsPage } from './pages/ClientsPage'
import { Contact } from './pages/Contact'
import { Faqs } from './pages/Faqs'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { PostPage } from './pages/PostPage'
import { ProjectPage } from './pages/ProjectPage'
import { ServicePage } from './pages/ServicePage'
import { ServicesPage } from './pages/ServicesPage'
import { WorkPage } from './pages/WorkPage'
import type { PageData, View } from './site/view'

function Page({ page, view }: { page: PageData; view: View }) {
  switch (page.kind) {
    case 'home':
      return <Home {...page} />
    case 'about':
      return <About {...page} />
    case 'services':
      return <ServicesPage {...page} />
    case 'service':
      return <ServicePage {...page} />
    case 'work':
      return <WorkPage {...page} />
    case 'project':
      return <ProjectPage {...page} />
    case 'clients':
      return <ClientsPage {...page} />
    case 'blog':
      return <Blog {...page} />
    case 'post':
      return <PostPage {...page} />
    case 'faqs':
      return <Faqs {...page} />
    case 'contact':
      return <Contact {...page} site={view.site} />
    case 'notFound':
      return <NotFound {...page} />
  }
}

export default function App({ view }: { view: View }) {
  const labelRef = useRef<HTMLDivElement>(null)
  const peekRef = useRef<HTMLImageElement>(null)
  const paused = usePageHidden()
  usePointerFx(labelRef, peekRef)
  const { site, path, ground, page, year } = view

  return (
    <div className={paused ? 'is-paused' : undefined}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav site={site} path={path} ground={ground} />
      <main id="main" tabIndex={-1} style={{ '--c': ground.bg, '--t': ground.fg }}>
        <Page page={page} view={view} />
      </main>
      <Footer site={site} year={year} short={page.kind === 'contact'} />
      <img ref={peekRef} className="peek" alt="" aria-hidden="true" />
      <div ref={labelRef} className="cur" aria-hidden="true" />
    </div>
  )
}
