import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { promisify } from 'node:util'

const derive = promisify<string, Buffer, number, Buffer>(scrypt)
const SESSION_MS = 7 * 24 * 3600_000
const MAX_FAILS = 5
const LOCK_MS = 15 * 60_000
export const MIN_PASSWORD = 10

type User = { email: string; salt: string; hash: string }

function readOr<T>(file: string, fallback: T, parse: (raw: string) => T): T {
  try {
    return parse(readFileSync(file, 'utf8'))
  } catch (e) {
    if (e instanceof Error && 'code' in e && e.code === 'ENOENT') return fallback
    throw e
  }
}

/** Editors, passwords and sessions. Sessions are signed cookies, so a restart does not sign anybody out. */
export class Auth {
  #usersFile: string
  #codeFile: string
  #key: Buffer
  #fails = new Map<string, { count: number; until: number }>()

  constructor(dir: string) {
    this.#usersFile = join(dir, 'users.json')
    this.#codeFile = join(dir, 'setup-code.txt')
    const keyFile = join(dir, 'session-key')
    let key = readOr(keyFile, '', (raw) => raw)
    if (!key) {
      key = randomBytes(32).toString('hex')
      writeFileSync(keyFile, key, { mode: 0o600 })
    }
    this.#key = Buffer.from(key, 'hex')
  }

  #users() {
    return readOr<User[]>(this.#usersFile, [], (raw) => JSON.parse(raw) as User[])
  }

  #write(users: User[]) {
    writeFileSync(`${this.#usersFile}.tmp`, JSON.stringify(users, null, 2), { mode: 0o600 })
    renameSync(`${this.#usersFile}.tmp`, this.#usersFile)
  }

  emails() {
    return this.#users().map((u) => u.email)
  }

  /** Before the first editor exists: the code that proves access to the server, or `undefined` afterwards. */
  setupCode() {
    if (this.#users().length) return
    let code = readOr(this.#codeFile, '', (raw) => raw)
    if (!code) {
      code = randomBytes(9).toString('base64url')
      writeFileSync(this.#codeFile, code, { mode: 0o600 })
      console.log(`CMS setup code: ${code}  (also in ${this.#codeFile})`)
    }
    return code
  }

  async setUp(code: string, email: string, password: string) {
    const expected = this.setupCode()
    if (!expected || !this.#allowed('setup')) return false
    if (!equal(code, expected)) return this.#fail('setup'), false
    await this.setPassword(email, password)
    rmSync(this.#codeFile)
    return true
  }

  /** Adds an editor or changes a password. A new password ends that editor's other sessions. */
  async setPassword(email: string, password: string) {
    const salt = randomBytes(16)
    const hash = await derive(password, salt, 64)
    const user = { email, salt: salt.toString('hex'), hash: hash.toString('hex') }
    this.#write([...this.#users().filter((u) => u.email !== email), user])
  }

  remove(email: string) {
    this.#write(this.#users().filter((u) => u.email !== email))
  }

  /** `'locked'` after too many wrong passwords. */
  async verify(email: string, password: string): Promise<boolean | 'locked'> {
    if (!this.#allowed(email)) return 'locked'
    const user = this.#users().find((u) => u.email === email)
    // Unknown addresses take the same time as wrong passwords.
    const hash = await derive(password, Buffer.from(user?.salt ?? '00', 'hex'), 64)
    if (user && timingSafeEqual(hash, Buffer.from(user.hash, 'hex'))) {
      this.#fails.delete(email)
      return true
    }
    this.#fail(email)
    return false
  }

  #allowed(key: string) {
    const f = this.#fails.get(key)
    if (f && f.until < Date.now()) this.#fails.delete(key)
    return (this.#fails.get(key)?.count ?? 0) < MAX_FAILS
  }

  #fail(key: string) {
    if (this.#fails.size > 1000) this.#fails.clear()
    this.#fails.set(key, { count: (this.#fails.get(key)?.count ?? 0) + 1, until: Date.now() + LOCK_MS })
  }

  #sign(email: string, expires: string, user: User) {
    return createHmac('sha256', this.#key).update(`${email}\n${expires}\n${user.hash}`).digest('base64url')
  }

  issue(email: string) {
    const user = this.#users().find((u) => u.email === email)!
    const expires = String(Date.now() + SESSION_MS)
    return [Buffer.from(email).toString('base64url'), expires, this.#sign(email, expires, user)].join('.')
  }

  /** The signed-in editor behind a session token. */
  who(token: string | undefined) {
    const [id, expires, signature] = token?.split('.') ?? []
    if (!signature || Number(expires) < Date.now()) return
    const email = Buffer.from(id, 'base64url').toString()
    const user = this.#users().find((u) => u.email === email)
    if (user && equal(signature, this.#sign(email, expires, user))) return email
  }
}

function equal(a: string, b: string) {
  const [x, y] = [Buffer.from(a), Buffer.from(b)]
  return x.length === y.length && timingSafeEqual(x, y)
}
