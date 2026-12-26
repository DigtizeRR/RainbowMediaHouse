import type { Content } from '../content/schema'
import { external } from '../content/link'

/** The page ends where it began: sky, with a card standing in the grass. `short`: without the call to action, for the page that is the call to action. */
export function Footer({ site, year, short }: { site: Content['site']; year: number; short: boolean }) {
  const { heading, intro, button, links, credit } = site.footer
  return (
    <footer>
      <div className="grass" aria-hidden="true" />
      <div className="foot">
        {!short && (
          <div className="cta-row">
            <h2>{heading}</h2>
            <div>
              <p>{intro}</p>
              <a className="mail" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </div>
            <a className="btn" href="/contact/">
              {button}
            </a>
          </div>
        )}
        <div className="foot-nav">
          <a href="/" aria-label={`${site.name}, home`}>
            <img src={site.logo.src} alt="" width="358" height="480" loading="lazy" />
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
      </div>
      <div className="grass near" aria-hidden="true" />
    </footer>
  )
}
