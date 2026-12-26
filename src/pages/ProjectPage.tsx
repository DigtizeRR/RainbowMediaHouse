import { Words } from '../components/Words'
import type { Picture } from '../content/fields'
import type { PropsOf } from '../site/view'

/** Two square pictures side by side, or three at the end of an odd number. */
function Pair({ pictures }: { pictures: Picture[] }) {
  if (!pictures.length) return null
  return (
    <div className="pair">
      {pictures.map((g) => (
        <div key={g.src} className="rise">
          <img src={g.src} alt={g.alt} width="1080" height="1080" loading="lazy" />
        </div>
      ))}
    </div>
  )
}

function Wide({ picture }: { picture: Picture }) {
  return (
    <div className="broad rise">
      <img src={picture.src} alt={picture.alt} loading="lazy" />
    </div>
  )
}

/**
 * Text and pictures take turns: overview, wide picture, story, pairs with wide pictures between them, what was delivered.
 * Without a story, what was delivered takes its place, so that the pictures do not follow each other without a break.
 */
export function ProjectPage({ project, detail, next }: PropsOf<'project'>) {
  const { name, slug, lead, cover, banner, facts, parts, delivered, wide, gallery } = project
  const top = banner.src ? banner : cover
  const [first, ...story] = parts
  // The first wide picture follows the overview, the others go between the pairs.
  const [opener, ...between] = wide
  const pairs: Picture[][] = []
  for (let i = 0; i < gallery.length; ) {
    const left = gallery.length - i
    pairs.push(gallery.slice(i, (i += left === 3 ? 3 : 2)))
  }

  const done = delivered.length > 0 && (
    <section className="two">
      <h2>{detail.delivered}</h2>
      <ul>
        {delivered.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
    </section>
  )

  return (
    <article id="case">
      <div className="banner" style={{ viewTransitionName: `cover-${slug}` }}>
        <img src={top.src} alt={top.alt} width="1600" height="1000" fetchPriority="high" />
        <div>
          <h1>
            <Words text={name} />
          </h1>
          <p>{lead}</p>
        </div>
      </div>
      <a className="back" href="/work/">
        {detail.back}
      </a>
      <section className="overview" aria-labelledby="ho">
        <div>
          <h2 id="ho">{detail.overview}</h2>
          {first && <p className="large">{first.heading}</p>}
          {first && <p>{first.text}</p>}
        </div>
        <dl>
          {facts.map((f) => (
            <div key={f.term}>
              <dt>{f.term}</dt>
              <dd>{f.detail}</dd>
            </div>
          ))}
        </dl>
      </section>
      {opener && <Wide picture={opener} />}
      {pairs.length > 0 && !opener && <Pair pictures={pairs.shift()!} />}
      {!story.length && done}
      {story.map((p, i) => (
        <div key={p.heading} className="chapter">
          <section className="two">
            <h2>{p.heading}</h2>
            <p>{p.text}</p>
          </section>
          {i < story.length - 1 && <Pair pictures={pairs.shift() ?? []} />}
        </div>
      ))}
      {pairs.map((pair, i) => (
        <div key={pair[0].src} className="chapter">
          <Pair pictures={pair} />
          {between[i] && <Wide picture={between[i]} />}
        </div>
      ))}
      {between.slice(pairs.length).map((p) => (
        <Wide key={p.src} picture={p} />
      ))}
      {story.length > 0 && done}
      {next.slug !== slug && (
        <a className="next" href={`/work/${next.slug}/`} data-cur="Next">
          <span>
            {detail.next}
            <b>{next.name}</b>
          </span>
          <span className="thumb" style={{ viewTransitionName: `cover-${next.slug}` }}>
            <img src={next.cover.src} alt="" width="1080" height="1080" loading="lazy" />
          </span>
        </a>
      )}
    </article>
  )
}
