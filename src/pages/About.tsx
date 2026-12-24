import { Mast } from '../components/Mast'
import { Process } from '../components/Process'
import { Say } from '../components/Say'
import { Testimonials } from '../components/Testimonials'
import type { PropsOf } from '../site/view'

export function About({ about, process, testimonials }: PropsOf<'about'>) {
  const { top, why, believe, mission, founder } = about
  return (
    <>
      <Mast {...top} />
      <Say text={believe} />
      <section id="why" aria-labelledby="hy">
        <h2 id="hy">{why.heading}</h2>
        <ol className="stack">
          {why.points.map((text, i) => (
            <li key={text} style={{ '--i': i }}>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>
      <div className="night">
        <Say label={mission.label} text={mission.text} />
      </div>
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
      <Process process={process} />
      <Testimonials heading={about.testimonialsHeading} testimonials={testimonials} />
    </>
  )
}
