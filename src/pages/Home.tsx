import { Clients } from '../components/Clients'
import { Hero } from '../components/hero/Hero'
import { PostList } from '../components/PostList'
import { Say } from '../components/Say'
import { ServiceCard } from '../components/ServiceCard'
import { Testimonials } from '../components/Testimonials'
import { WorkCard } from '../components/WorkCard'
import type { PropsOf } from '../site/view'

export function Home({ home, services, work, posts, read, clients, testimonials }: PropsOf<'home'>) {
  const { hero, studio } = home
  return (
    <>
      <Hero hero={hero} />
      <Say text={studio.statement}>
        <div className="aside">
          <p>{studio.small}</p>
          <a className="btn" href={studio.button.href}>
            {studio.button.label}
          </a>
        </div>
      </Say>
      <section id="services" aria-labelledby="hs">
        <div className="row">
          <h2 id="hs">{home.services.heading}</h2>
          <a className="btn" href="/services/">
            {home.services.button}
          </a>
        </div>
        <div className="sgrid">
          {services.map((s) => (
            <ServiceCard key={s.slug} service={s} />
          ))}
        </div>
      </section>
      <section id="work" aria-labelledby="hk">
        <div className="row">
          <h2 id="hk">{home.work.heading}</h2>
          <a className="btn" href="/work/">
            {home.work.button}
          </a>
        </div>
        <div className="grid">
          {work.map((p) => (
            <WorkCard key={p.slug} work={p} />
          ))}
        </div>
      </section>
      <Clients heading={home.clientsHeading} names={clients} />
      <Testimonials heading={home.testimonialsHeading} testimonials={testimonials} />
      <section id="journal" aria-labelledby="hj">
        <div className="row">
          <h2 id="hj">{home.journal.heading}</h2>
          <a className="btn" href="/blog/">
            {home.journal.button}
          </a>
        </div>
        <PostList posts={posts} read={read} />
      </section>
    </>
  )
}
