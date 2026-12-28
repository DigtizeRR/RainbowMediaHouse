/** Paragraphs of a CMS text: headings, lists, pictures and so on stand between blank lines. */
export const blocksOf = (text: string) => text.trim().split(/\n\s*\n/)

/** Address of a heading within its page: the place of its block in the text. */
export const headingId = (block: number) => `part-${block}`

/** The headings of a CMS text without their marks, for a table of contents. */
export function headingsOf(text: string) {
  return blocksOf(text).flatMap((block, i) => {
    const m = /^(###?) (.+)/.exec(block)
    if (!m) return []
    return [{ id: headingId(i), sub: m[1] === '###', text: m[2].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*+/g, '') }]
  })
}
