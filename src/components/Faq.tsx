import { faqs, headings } from '../content/site'

export function Faq() {
  return (
    <section id="faq" aria-labelledby="hf">
      <h2 id="hf">{headings.faq}</h2>
      <div>
        {faqs.map((f) => (
          <details key={f.q} name="faq">
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
