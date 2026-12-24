import { cpSync, existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * Where content and secrets live.
 * Without DATA_DIR the CMS edits `content/` in this repo, so every save is a change you can commit.
 * On a server set DATA_DIR to a folder outside the deploy: it starts as a copy of `content/` and deploys never touch it.
 */
export function openData(root: string) {
  const dataDir = process.env.DATA_DIR && resolve(process.env.DATA_DIR)
  const seed = resolve(root, 'content')
  const content = dataDir ? resolve(dataDir, 'content') : seed
  const secret = dataDir ? resolve(dataDir, 'private') : resolve(root, 'data')
  if (!existsSync(content)) cpSync(seed, content, { recursive: true })
  mkdirSync(secret, { recursive: true, mode: 0o700 })
  return { content, uploads: resolve(content, 'uploads'), secret }
}
