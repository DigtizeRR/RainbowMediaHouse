import type { Content } from '../content/schema'

export function Process({ process: { heading, steps } }: { process: Content['process'] }) {
  return (
    <section id="process" aria-labelledby="hp">
      <h2 id="hp">{heading}</h2>
      <ol id="steps">
        {steps.map((s, i) => (
          <li key={s.title} className="rise" style={{ '--i': i }}>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
