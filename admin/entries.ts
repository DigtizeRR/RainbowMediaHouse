import { createContext } from 'react'
import { blank, type ListField, type Problem } from '../src/content/fields'

/** What the server refused, so each field can show its own message. */
export const Problems = createContext<Problem[]>([])

export const slugify = (s: string) =>
  s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

type Rec = Record<string, unknown>
export function move<T>(list: T[], from: number, to: number) {
  const next = list.toSpliced(from, 1)
  next.splice(to, 0, list[from])
  return next
}

/** The name of a list entry in the CMS. */
export function entryTitle(field: ListField, value: unknown, i: number) {
  const name = field.title && (value as Rec)[field.title]
  return typeof name === 'string' && name ? name : `New ${field.item} ${i + 1}`
}

export function newEntry(field: ListField) {
  const value = blank(field.of)
  return field.of.kind === 'group' && 'date' in field.of.fields
    ? { ...(value as Rec), date: new Date().toISOString().slice(0, 10) }
    : value
}
