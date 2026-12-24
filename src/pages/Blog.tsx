import { Mast } from '../components/Mast'
import { PostList } from '../components/PostList'
import { formatDate } from '../content/format'
import type { PropsOf } from '../site/view'

export function Blog({ blogPage, posts }: PropsOf<'blog'>) {
  const [latest, ...older] = posts
  return (
    <>
      <Mast {...blogPage.top} />
      <section aria-label="Posts">
        {latest && (
          <a className="latest" href={`/blog/${latest.slug}/`} data-cur={blogPage.read}>
            <div className="photo">
              <img src={latest.cover.src} alt={latest.cover.alt} width="1080" height="1080" />
            </div>
            <div>
              <time dateTime={latest.date}>{formatDate(latest.date)}</time>
              <h2>{latest.title}</h2>
              <p>{latest.excerpt}</p>
            </div>
          </a>
        )}
        <PostList posts={older} read={blogPage.read} />
      </section>
    </>
  )
}
