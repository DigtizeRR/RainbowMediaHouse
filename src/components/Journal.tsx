import { headings, posts } from '../content/site'

export function Journal() {
  return (
    <section id="journal" aria-labelledby="hj">
      <h2 id="hj">{headings.journal}</h2>
      <div id="posts">
        {posts.map((p) => (
          <a key={p.href} href={p.href} target="_blank" rel="noopener">
            <span>{p.date}</span>
            <b>{p.title}</b>
            <span>Read on our site</span>
          </a>
        ))}
      </div>
    </section>
  )
}
