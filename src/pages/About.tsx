import { Logos } from '../components/Logos'
import { Mast } from '../components/Mast'
import { PaperWall } from '../components/PaperWall'
import { Process } from '../components/Process'
import { Say } from '../components/Say'
import type { PropsOf } from '../site/view'

const LOGO_ROWS = 3

export function About({ about, photos, process, testimonials, clients }: PropsOf<'about'>) {
  const { top, believe, founder } = about
  const perRow = Math.ceil(clients.length / LOGO_ROWS)
  return (
    <>
      <Mast {...top} />
      <ul className="collage">
        {photos.map((p) => (
          <li key={p.src}>
            <img src={p.src} alt={p.alt} />
          </li>
        ))}
      </ul>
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
        {Array.from({ length: LOGO_ROWS }, (_, i) => (
          <Logos key={i} clients={clients.slice(i * perRow, (i + 1) * perRow)} label={`Client logos, row ${i + 1}`} back={i % 2 === 1} />
        ))}
      </section>
      <PaperWall heading={about.testimonialsHeading} screenshots={about.screenshots} testimonials={testimonials} />
      <Process process={process} />
    </>
  )
}
