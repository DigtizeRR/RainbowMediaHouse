import { useState, type CSSProperties } from 'react'
import { EMAIL, faqs } from '../content/site'

export function Faq() {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <section className="sec" id="faq" aria-labelledby="v6-faq">
      <div className="wrap faq-grid">
        <div className="faq-side" data-rv="">
          <p className="label">Good to know</p>
          <h2 className="poster" id="v6-faq" style={{ marginTop: 16 }}>
            Questions, answered.
          </h2>
          <p>
            Still curious? Write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and a real person from the team will reply.
          </p>
        </div>
        <div className="faq-list" data-rv="" style={{ '--rd': '.1s' } as CSSProperties}>
          {faqs.map((f, i) => {
            const isOpen = open === i
            return (
              <div key={f.q} className={isOpen ? 'faq-item open' : 'faq-item'}>
                <h3>
                  <button
                    className="faq-q"
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`v6-fa${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    {f.q}
                    <i aria-hidden="true" />
                  </button>
                </h3>
                <div className="faq-a" id={`v6-fa${i}`}>
                  <div>
                    <p>{f.a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
