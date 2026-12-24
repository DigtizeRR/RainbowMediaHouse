import { DISCIPLINE_COLOR, type ServiceCard as Service } from '../site/view'

export function ServiceCard({ service: { name, slug, discipline, text, picture, bg, fg } }: { service: Service }) {
  return (
    <a className="s rise" href={`/services/${slug}/`}>
      <div className="pan" style={{ '--c': bg, '--t': fg }}>
        {picture.src ? (
          <img src={picture.src} alt={picture.alt} width="1280" height="880" loading="lazy" />
        ) : (
          <b aria-hidden="true">{name}</b>
        )}
      </div>
      <div className="cap">
        <h3>{name}</h3>
        <span style={{ '--dot': DISCIPLINE_COLOR[discipline] }}>{discipline}</span>
        <p>{text}</p>
      </div>
    </a>
  )
}
