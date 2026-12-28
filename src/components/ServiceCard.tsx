import type { ServiceCard as Service } from '../site/view'

/** A folder with photographs of the service's work in it: glass at the top of its front, white with the name at the bottom. */
export function ServiceCard({ service: { name, slug, includes, photos }, dupe }: { service: Service; dupe?: boolean }) {
  // The first one is in the middle and on top; the others are mostly covered. Repeated without words behind the glass.
  const fan = (behindGlass: boolean) =>
    photos.map((p, i) => <img key={p.src} src={p.src} alt={i || behindGlass ? '' : p.alt} width="1080" height="1080" loading="lazy" />)
  return (
    <a className="folder" href={`/services/${slug}/`} tabIndex={dupe ? -1 : undefined}>
      {fan(false)}
      <div className="leaf">
        <div className="frost">
          <div>{fan(true)}</div>
        </div>
        <h3>{name}</h3>
        <p>{includes.join(', ')}</p>
        <span className="go" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6">
            <path d="M6 18 17 7M8 7h9v9" />
          </svg>
        </span>
      </div>
    </a>
  )
}
