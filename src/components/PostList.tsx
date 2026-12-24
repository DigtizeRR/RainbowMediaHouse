import { formatDate } from '../content/format'
import type { PostCard } from '../site/view'

export function PostList({ posts, read }: { posts: PostCard[]; read: string }) {
  return (
    <div id="posts">
      {posts.map((p) => (
        <a key={p.slug} href={`/blog/${p.slug}/`} data-pic={p.cover.src}>
          <time dateTime={p.date}>{formatDate(p.date)}</time>
          <b>{p.title}</b>
          <span>{read}</span>
        </a>
      ))}
    </div>
  )
}
