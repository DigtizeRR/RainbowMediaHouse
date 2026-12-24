import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { check, type Problem } from '../src/content/fields.ts'
import { docIds, schema, type Content, type DocId } from '../src/content/schema.ts'

const KEEP_VERSIONS = 50

type Doc = { value: unknown; rev: string; mtime: number }
type Version = { by: string; value: unknown }

export type SaveResult =
  | { ok: true; rev: string; value: unknown }
  | { ok: false; reason: 'conflict' }
  | { ok: false; reason: 'invalid'; problems: Problem[] }

/** Site content as one JSON file per document, with the versions each save replaced. */
export class Store {
  #docs = new Map<DocId, Doc>()
  #dir: string
  #historyDir: string

  constructor(dir: string, historyDir: string) {
    this.#dir = dir
    this.#historyDir = historyDir
  }

  /** Reads a document. The file is parsed again only after it changed, so edits by hand or by git show up too. */
  get(id: DocId): Doc {
    const file = join(this.#dir, `${id}.json`)
    const mtime = statSync(file).mtimeMs
    const known = this.#docs.get(id)
    if (known?.mtime === mtime) return known
    const raw = readFileSync(file, 'utf8')
    // Fills in fields that were added to the schema after this file was written.
    const value = check(schema[id], JSON.parse(raw), [])
    const doc = { value, rev: createHash('sha256').update(raw).digest('hex').slice(0, 16), mtime }
    this.#docs.set(id, doc)
    return doc
  }

  all() {
    const docs = docIds.map((id) => [id, this.get(id)] as const)
    return {
      // Every value went through `check` with its schema, which is what `Content` is derived from.
      content: Object.fromEntries(docs.map(([id, d]) => [id, d.value])) as Content,
      rev: docs.map(([, d]) => d.rev).join(),
    }
  }

  /** `rev` is the version the editor started from; somebody else's newer save is never overwritten. */
  save(id: DocId, input: unknown, rev: string, by: string): SaveResult {
    const current = this.get(id)
    if (current.rev !== rev) return { ok: false, reason: 'conflict' }
    const problems: Problem[] = []
    const value = check(schema[id], input, problems)
    if (problems.length) return { ok: false, reason: 'invalid', problems }

    const versions = join(this.#historyDir, id)
    mkdirSync(versions, { recursive: true })
    const replaced: Version = { by, value: current.value }
    writeFileSync(join(versions, `${Date.now()}.json`), JSON.stringify(replaced))
    for (const old of this.#versions(id).slice(KEEP_VERSIONS)) rmSync(join(versions, `${old}.json`))

    // Write aside, then rename, so a crash never leaves half a file.
    const file = join(this.#dir, `${id}.json`)
    writeFileSync(`${file}.tmp`, `${JSON.stringify(value, null, 2)}\n`)
    renameSync(`${file}.tmp`, file)
    this.#docs.delete(id)
    const saved = this.get(id)
    return { ok: true, rev: saved.rev, value: saved.value }
  }

  /** Times of the replaced versions, newest first. */
  #versions(id: DocId) {
    try {
      return readdirSync(join(this.#historyDir, id)).map((f) => parseInt(f)).sort((a, b) => b - a)
    } catch {
      return []
    }
  }

  history(id: DocId) {
    return this.#versions(id).map((at) => ({ at, by: this.#version(id, at).by }))
  }

  /** An old version in today's shape, or `undefined`. */
  version(id: DocId, at: number) {
    if (this.#versions(id).includes(at)) return check(schema[id], this.#version(id, at).value, [])
  }

  #version(id: DocId, at: number) {
    return JSON.parse(readFileSync(join(this.#historyDir, id, `${at}.json`), 'utf8')) as Version
  }
}
