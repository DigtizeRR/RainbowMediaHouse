import { Mast } from '../components/Mast'
import { PaperWall } from '../components/PaperWall'
import { Process } from '../components/Process'
import { Say } from '../components/Say'
import type { PropsOf } from '../site/view'

/** A strip with fewer photos looks unfinished. */
const TEAM_FROM = 3

export function About({ about, process, testimonials, clients }: PropsOf<'about'>) {
  const { top, believe, founder, team } = about
  return (
    <>
      <Mast {...top} />
      <Say text={believe} />
      <section id="founder" aria-labelledby="hd">
        <div className="photo">
          <img src={founder.photo.src} alt={founder.photo.alt} width="886" height="1142" loading="lazy" />
        </div>
        <div>
          <h2 id="hd">{founder.heading}</h2>
          {founder.message.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="sign">{founder.name}</p>
        </div>
      </section>
      <section id="partners" aria-labelledby="hc">
        <h2 id="hc">{about.clientsHeading}</h2>
        <ul className="wall">
          {clients.map((c) => (
            <li key={c.name}>
              <img src={c.logo.src} alt={c.logo.alt || c.name} loading="lazy" />
            </li>
          ))}
        </ul>
      </section>
      <PaperWall heading={about.testimonialsHeading} screenshots={about.screenshots} testimonials={testimonials} />
      <Process process={process} />
      {team.length >= TEAM_FROM && (
        <ul className="team" tabIndex={0} aria-label="Team photos">
          {team.map((p) => (
            <li key={p.src}>
              <img src={p.src} alt={p.alt} loading="lazy" />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
