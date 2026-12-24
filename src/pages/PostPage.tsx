import { Markdown } from '../components/Markdown'
import { Mast } from '../components/Mast'
import { PostCards } from '../components/PostCards'
import { formatDate } from '../content/format'
import type { PropsOf } from '../site/view'

export function PostPage({ post, blogPage, more }: PropsOf<'post'>) {
  return (
    <>
      <div className="progress" aria-hidden="true" />
      <article>
        <Mast title={post.title} back={{ href: '/blog/', label: blogPage.back }} long>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </Mast>
        <div className="post">
          <img className="post-cover" src={post.cover.src} alt={post.cover.alt} width="1080" height="1080" />
          <div className="prose">
            <Markdown text={post.body} />
          </div>
        </div>
      </article>
      {more.length > 0 && (
        <section id="journal" aria-labelledby="hj">
          <h2 id="hj">{blogPage.more}</h2>
          <PostCards posts={more} read={blogPage.read} />
        </section>
      )}
    </>
  )
}
