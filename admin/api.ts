import type { Problem } from '../src/content/fields'
import type { DocId } from '../src/content/schema'

export class ApiError extends Error {
  status: number
  problems: Problem[]
  constructor(status: number, message: string, problems: Problem[] = []) {
    super(message)
    this.status = status
    this.problems = problems
  }
}

type Failure = { message: string; problems?: Problem[] }

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const init: RequestInit = { method }
  if (body instanceof Blob) init.body = body
  else if (body !== undefined) {
    init.body = JSON.stringify(body)
    init.headers = { 'Content-Type': 'application/json' }
  }
  let res: Response
  try {
    res = await fetch(`/api${path}`, init)
  } catch {
    throw new ApiError(0, 'The server does not answer. Your changes are still here; try again.')
  }
  const data: unknown = await res.json()
  if (!res.ok) {
    const { message, problems } = data as Failure
    throw new ApiError(res.status, message, problems)
  }
  return data as T
}

export type Doc = { value: unknown; rev: string }
export type MediaFile = { src: string; size: number; at: number; used: boolean }
const q = encodeURIComponent

export const api = {
  session: () => call<{ user: string | null; setup: boolean }>('GET', '/session'),
  setUp: (code: string, email: string, password: string) => call<{ user: string }>('POST', '/setup', { code, email, password }),
  login: (email: string, password: string) => call<{ user: string }>('POST', '/login', { email, password }),
  logout: () => call('POST', '/logout', {}),
  doc: (id: DocId) => call<Doc>('GET', `/content/${id}`),
  save: (id: DocId, doc: Doc) => call<Doc>('PUT', `/content/${id}`, doc),
  history: (id: DocId) => call<{ at: number; by: string }[]>('GET', `/history/${id}`),
  version: (id: DocId, at: number) => call<{ value: unknown }>('GET', `/history/${id}/${at}`),
  preview: (id: DocId, value: unknown, path: string) => call<{ html: string }>('POST', '/preview', { id, value, path }),
  media: () => call<MediaFile[]>('GET', '/media'),
  upload: (file: Blob, name: string) => call<{ src: string }>('POST', `/media?name=${q(name)}`, file),
  removeMedia: (src: string) => call('DELETE', `/media?src=${q(src)}`),
  users: () => call<string[]>('GET', '/users'),
  addUser: (email: string, password: string) => call<string[]>('POST', '/users', { email, password }),
  removeUser: (email: string) => call<string[]>('DELETE', `/users?email=${q(email)}`),
  password: (current: string, password: string) => call('POST', '/password', { current, password }),
}

export const messageOf = (e: unknown) => (e instanceof Error ? e.message : String(e))
