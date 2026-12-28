import type { ReactNode } from 'react'
import { blocksOf, headingId } from '../content/headings'
import { external } from '../content/link'

const INLINE = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(((?:https?:\/\/|mailto:|tel:|\/(?!\/))[^)\s]+)\)/g

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let from = 0
  for (const m of text.matchAll(INLINE)) {
    if (m.index > from) out.push(text.slice(from, m.index))
    from = m.index + m[0].length
    const [, bold, italic, label, href] = m
    if (bold) out.push(<strong key={from}>{inline(bold)}</strong>)
    else if (italic) out.push(<em key={from}>{inline(italic)}</em>)
    else out.push(<a key={from} href={href} {...external(href)}>{label}</a>)
  }
  if (from < text.length) out.push(text.slice(from))
  return out
}

/**
 * The part of Markdown the CMS offers: ## and ### headings, lists, > quotes, pictures, **bold**, *italic*, [links](/).
 * Builds elements, never HTML strings, so text from the CMS cannot inject markup.
 */
export function Markdown({ text }: { text: string }) {
  return blocksOf(text).map((block, i) => {
    const image = /^!\[([^\]]*)\]\((\/uploads\/[^)\s]+)\)$/.exec(block)
    if (image) return <img key={i} src={image[2]} alt={image[1]} loading="lazy" />
    if (block.startsWith('### ')) return <h3 key={i} id={headingId(i)}>{inline(block.slice(4))}</h3>
    if (block.startsWith('## ')) return <h2 key={i} id={headingId(i)}>{inline(block.slice(3))}</h2>
    const lines = block.split('\n')
    if (lines.every((l) => l.startsWith('> '))) return <blockquote key={i}>{inline(lines.map((l) => l.slice(2)).join(' '))}</blockquote>
    if (lines.every((l) => l.startsWith('- '))) return <ul key={i}>{lines.map((l, k) => <li key={k}>{inline(l.slice(2))}</li>)}</ul>
    if (lines.every((l) => /^\d+\. /.test(l))) return <ol key={i}>{lines.map((l, k) => <li key={k}>{inline(l.replace(/^\d+\. /, ''))}</li>)}</ol>
    return <p key={i}>{inline(lines.join(' '))}</p>
  })
}
