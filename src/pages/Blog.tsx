import { Mast } from '../components/Mast'
import { PostCards } from '../components/PostCards'
import type { PropsOf } from '../site/view'

export function Blog({ blogPage, posts }: PropsOf<'blog'>) {
  return (
    <>
      <Mast {...blogPage.top} long />
      <section id="journal" aria-label="Posts">
        <PostCards posts={posts} read={blogPage.read} level="h2" />
      </section>
    </>
  )
}
