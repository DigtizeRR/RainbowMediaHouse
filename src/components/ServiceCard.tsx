import type { ServiceCard as Service } from '../site/view'

/** A tall photo with the name on top and what the service covers on a pane of glass. */
export function ServiceCard({ service, dupe }: { service: Service; dupe?: boolean }) {
  const { name, slug, includes, tall, picture } = service
  const photo = tall.src ? tall : picture
  return (
    <a className="tall" href={`/services/${slug}/`} tabIndex={dupe ? -1 : undefined}>
      {photo.src && <img src={photo.src} alt={photo.alt} width="1080" height="1080" loading="lazy" />}
      <h3>{name}</h3>
      <ul className="pills">
        {includes.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </a>
  )
}
