import { Mast } from '../components/Mast'
import { FAQ_TOPICS } from '../content/schema'
import type { PropsOf } from '../site/view'

export function Faqs({ faqPage, faqs }: PropsOf<'faqs'>) {
  return (
    <>
      <Mast {...faqPage.top} />
      {FAQ_TOPICS.map((topic, i) => {
        const items = faqs.filter((f) => f.topic === topic)
        return (
          items.length > 0 && (
            <section key={topic} className="faq" aria-labelledby={`faq${i}`}>
              <h2 id={`faq${i}`}>{topic}</h2>
              <div>
                {items.map((f) => (
                  <details key={f.q} name="faq">
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )
        )
      })}
    </>
  )
}
