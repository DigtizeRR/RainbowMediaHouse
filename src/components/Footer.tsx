import type { Content } from '../content/schema'
import { external } from '../content/link'
import { Arch } from './Arch'

/** `short`: without the call to action, for the page that is the call to action. */
export function Footer({ site, year, short }: { site: Content['site']; year: number; short: boolean }) {
  const { heading, intro, button, links, credit } = site.footer
  return (
    <footer className={short ? 'short' : undefined}>
      {!short && (
        <div className="cta-row">
          <div>
            <h2>{heading}</h2>
            <p>{intro}</p>
            <a className="mail" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <a className="btn solid" href="/contact/">
              {button}
            </a>
          </div>
          <Arch />
        </div>
      )}
      <div className="foot-nav">
        <a href="/" aria-label={`${site.name}, home`}>
          <img src={site.logoLight.src} alt="" width="358" height="480" />
        </a>
        <nav aria-label="Footer">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <ul>
          {site.socials.map((s) => (
            <li key={s.href}>
              <a href={s.href} {...external(s.href)}>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="base">
        <p>{site.location}</p>
        <p>
          © {year} {site.name}. All rights reserved.
        </p>
        <p>
          {credit.before}{' '}
          <a href={credit.href} {...external(credit.href)}>
            {credit.name}
          </a>
        </p>
      </div>
    </footer>
  )
}
