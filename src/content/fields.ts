/**
 * Field kinds for site content. One description gives three things:
 * the TypeScript type (`Value`), the form in the CMS, and the check the server runs before saving (`check`).
 */

type Base = { label: string; hint?: string }
export type Picture = { src: string; alt: string }

/** `start`: the text for content that was saved before this field existed. An editor who empties the field keeps it empty. */
export type TextField = Base & { kind: 'text'; long?: boolean; required?: boolean; start?: string }
export type MarkdownField = Base & { kind: 'markdown' }
export type NumberField = Base & { kind: 'number' }
export type ToggleField = Base & { kind: 'toggle' }
export type SlugField = Base & { kind: 'slug' }
export type LinkField = Base & { kind: 'link' }
export type DateField = Base & { kind: 'date' }
export type ColorField = Base & { kind: 'color' }
export type PictureField = Base & { kind: 'picture'; required?: boolean }
export type VideoField = Base & { kind: 'video' }
export type ChoiceField<T extends string = string> = Base & { kind: 'choice'; options: readonly T[] }
export type ChoicesField<T extends string = string> = Base & { kind: 'choices'; options: readonly T[] }
/** Links to items of another list, by slug. */
export type RefsField = Base & { kind: 'refs'; to: 'services' | 'projects' }
export type GroupField = Base & { kind: 'group'; fields: Record<string, Field> }
/** `item`: what one entry is called. `title`: the key whose value names an entry in the CMS. */
export type ListField = Base & { kind: 'list'; of: Field; item: string; title?: string }

export type Field =
  | TextField | MarkdownField | NumberField | ToggleField | SlugField | LinkField | DateField | ColorField
  | PictureField | VideoField | ChoiceField | ChoicesField | RefsField | GroupField | ListField

export type Value<F> = F extends { kind: 'group'; fields: infer G }
  ? { -readonly [K in keyof G]: Value<G[K]> }
  : F extends { kind: 'list'; of: infer O }
    ? Value<O>[]
    : F extends { kind: 'choice'; options: readonly (infer T)[] }
      ? T
      : F extends { kind: 'choices'; options: readonly (infer T)[] }
        ? T[]
        : F extends { kind: 'refs' }
          ? string[]
          : F extends { kind: 'number' }
            ? number
            : F extends { kind: 'toggle' }
              ? boolean
              : F extends { kind: 'picture' }
                ? Picture
                : string

/* Builders */
type Hint = { hint?: string }
export const text = (label: string, o: Hint & { long?: boolean; required?: boolean; start?: string } = {}) =>
  ({ kind: 'text', label, ...o }) satisfies TextField
export const title = (label: string, o: Hint & { start?: string } = {}) => text(label, { required: true, ...o })
export const para = (label: string, o: Hint = {}) => text(label, { long: true, ...o })
export const markdown = (label: string, o: Hint = {}) => ({ kind: 'markdown', label, ...o }) satisfies MarkdownField
export const number = (label: string, o: Hint = {}) => ({ kind: 'number', label, ...o }) satisfies NumberField
export const toggle = (label: string, o: Hint = {}) => ({ kind: 'toggle', label, ...o }) satisfies ToggleField
export const slug = (o: Hint = {}) => ({ kind: 'slug', label: 'Page address', ...o }) satisfies SlugField
export const link = (label: string, o: Hint = {}) => ({ kind: 'link', label, ...o }) satisfies LinkField
export const date = (label: string, o: Hint = {}) => ({ kind: 'date', label, ...o }) satisfies DateField
export const color = (label: string, o: Hint = {}) => ({ kind: 'color', label, ...o }) satisfies ColorField
export const picture = (label: string, o: Hint & { required?: boolean } = {}) =>
  ({ kind: 'picture', label, ...o }) satisfies PictureField
export const video = (label: string, o: Hint = {}) => ({ kind: 'video', label, ...o }) satisfies VideoField
export const choice = <const T extends string>(label: string, options: readonly T[], o: Hint = {}) =>
  ({ kind: 'choice', label, options, ...o }) satisfies ChoiceField<T>
export const choices = <const T extends string>(label: string, options: readonly T[], o: Hint = {}) =>
  ({ kind: 'choices', label, options, ...o }) satisfies ChoicesField<T>
export const refs = (label: string, to: RefsField['to'], o: Hint = {}) =>
  ({ kind: 'refs', label, to, ...o }) satisfies RefsField
export const group = <T extends Record<string, Field>>(label: string, fields: T, o: Hint = {}) =>
  ({ kind: 'group' as const, label, fields, ...o })
export const list = <T extends Field>(label: string, item: string, of: T, o: Hint & { title?: string } = {}) =>
  ({ kind: 'list' as const, label, item, of, ...o })

/* Checks */
export const COLORS = ['ink', 'paper', 'sand', 'red', 'sun', 'blue', 'green', 'sky'] as const
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
/** Other schemes (`javascript:`) would run in the visitor's browser. */
const LINK = /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/
const COLOR = new RegExp(`^(#[0-9a-fA-F]{6}|var\\(--(${COLORS.join('|')})\\))$`)
const FILE = /^\/uploads\/[\w./-]+$/
const DAY = /^\d{4}-\d{2}-\d{2}$/

/** A new, empty value for a field. */
export function blank(field: Field): unknown {
  switch (field.kind) {
    case 'group':
      return Object.fromEntries(Object.entries(field.fields).map(([k, f]) => [k, blank(f)]))
    case 'list':
    case 'choices':
    case 'refs':
      return []
    case 'number':
      return 0
    case 'toggle':
      return false
    case 'picture':
      return { src: '', alt: '' }
    case 'choice':
      return field.options[0]
    case 'color':
      return 'var(--sand)'
    default:
      return ''
  }
}

export type Problem = { path: string; message: string }
export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/**
 * Returns `value` in the shape of `field`: missing keys filled in, unknown keys dropped.
 * Everything that is not acceptable is added to `problems`.
 */
export function check(field: Field, value: unknown, problems: Problem[], path = ''): unknown {
  const bad = (message: string) => problems.push({ path, message: `${field.label}: ${message}` })
  const at = (key: string | number) => (path ? `${path}.${key}` : `${key}`)
  if (value === undefined) value = (field.kind === 'text' && field.start) || blank(field)

  switch (field.kind) {
    case 'group': {
      if (!isRecord(value)) bad('wrong format')
      const from = isRecord(value) ? value : {}
      return Object.fromEntries(
        Object.entries(field.fields).map(([k, f]) => [k, check(f, Object.hasOwn(from, k) ? from[k] : undefined, problems, at(k))]),
      )
    }
    case 'list': {
      if (!Array.isArray(value)) return bad('wrong format'), []
      const items = value.map((v, i) => check(field.of, v, problems, at(i)))
      if (field.of.kind === 'group' && 'slug' in field.of.fields) {
        const seen = new Set<unknown>()
        items.forEach((item, i) => {
          const s = isRecord(item) && item.slug
          if (seen.has(s)) problems.push({ path: at(i), message: `Page address "${s}" is used twice` })
          seen.add(s)
        })
      }
      return items
    }
    case 'choices':
    case 'refs': {
      if (!Array.isArray(value) || !value.every((v) => typeof v === 'string')) return bad('wrong format'), []
      if (field.kind === 'choices' && !value.every((v) => field.options.includes(v))) bad('unknown option')
      return value
    }
    case 'number':
      if (typeof value !== 'number' || !Number.isFinite(value)) return bad('must be a number'), 0
      return value
    case 'toggle':
      if (typeof value !== 'boolean') return bad('wrong format'), false
      return value
    case 'picture': {
      const { src, alt } = isRecord(value) ? value : {}
      if (typeof src !== 'string' || typeof alt !== 'string') return bad('wrong format'), { src: '', alt: '' }
      if (src ? !FILE.test(src) || src.includes('..') : field.required) bad('choose a picture')
      return { src, alt }
    }
  }

  if (typeof value !== 'string') return bad('wrong format'), blank(field)
  switch (field.kind) {
    case 'text':
      if (field.required && !value.trim()) bad('cannot be empty')
      break
    case 'slug':
      if (!SLUG.test(value)) bad('use lowercase letters, numbers and single hyphens')
      break
    case 'link':
      if (!LINK.test(value)) bad('start with / for a page here, or https://, mailto: or tel:')
      break
    case 'date':
      if (!DAY.test(value) || Number.isNaN(Date.parse(value))) bad('choose a date')
      break
    case 'color':
      if (!COLOR.test(value)) bad('choose a colour')
      break
    case 'video':
      if (!FILE.test(value) || value.includes('..')) bad('choose a video')
      break
    case 'choice':
      if (!field.options.includes(value)) bad('unknown option')
      break
  }
  return value
}
