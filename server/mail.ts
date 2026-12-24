import { spawn } from 'node:child_process'

export type Mail = { to: string; replyTo: string; subject: string; text: string }

/** Header text as RFC 2047 words, so any language works and no input can start a new header. */
function encoded(text: string) {
  const chars = [...text]
  const words: string[] = []
  // 11 characters are at most 44 bytes, which keeps each word under the 75 character limit.
  for (let i = 0; i < chars.length; i += 11) words.push(`=?UTF-8?B?${Buffer.from(chars.slice(i, i + 11).join('')).toString('base64')}?=`)
  return words.join('\n ')
}

export function compose({ to, replyTo, subject, text }: Mail) {
  return [
    // Our own address: the visitor's would fail the spam checks of their mail provider.
    `From: ${encoded('Rainbow website')} <${to}>`,
    `To: <${to}>`,
    `Reply-To: <${replyTo}>`,
    `Subject: ${encoded(subject)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(text).toString('base64').replace(/.{76}/g, '$&\n'),
    '',
  ].join('\n')
}

/** Hands the message to the server's own mail system. */
export function sendmail(mail: Mail) {
  return new Promise<void>((done, fail) => {
    const child = spawn('/usr/sbin/sendmail', ['-i', '-f', mail.to, '--', mail.to], { stdio: ['pipe', 'ignore', 'pipe'], timeout: 20_000 })
    let errors = ''
    child.stderr.on('data', (chunk: Buffer) => (errors += chunk))
    child.on('error', fail)
    child.on('close', (code) => (code === 0 ? done() : fail(new Error(`sendmail ended with ${code}: ${errors}`))))
    // If sendmail stops early, `close` reports it.
    child.stdin.on('error', () => {})
    child.stdin.end(compose(mail))
  })
}
