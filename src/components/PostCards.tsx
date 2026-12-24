import { formatDate } from '../content/format'
import type { PostCard } from '../site/view'

/** Posts as tall covers behind frosted glass with a short title; the glass clears under the pointer. */
export function PostCards({ posts, read }: { posts: PostCard[]; read: string }) {
  return (
    <div className="covers">
      {posts.map((p) => (
        <a key={p.slug} className="rise" href={`/blog/${p.slug}/`} data-cur={read}>
          <div className="front-page">
            <img src={p.cover.src} alt="" width="1080" height="1080" loading="lazy" />
            <span className="tag">{p.tag}</span>
            <b aria-hidden="true">{p.short || p.title}</b>
          </div>
          <time dateTime={p.date}>{formatDate(p.date)}</time>
          <h3>{p.title}</h3>
        </a>
      ))}
    </div>
  )
}
