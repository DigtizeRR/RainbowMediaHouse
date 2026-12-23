import { headings, steps } from '../content/site'

export function Process() {
  return (
    <section id="process" aria-labelledby="hp">
      <h2 id="hp">{headings.process}</h2>
      <ol id="steps">
        {steps.map((s) => (
          <li key={s.title}>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
