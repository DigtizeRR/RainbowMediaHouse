import { studio } from '../content/site'

export function Studio() {
  return (
    <section className="say" id="studio">
      <p>{studio.statement}</p>
      <p className="small">{studio.small}</p>
    </section>
  )
}
