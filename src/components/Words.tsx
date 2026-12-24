import { Fragment } from 'react'

/** Splits text so CSS can move or light one word at a time (`--i` of `--n`). */
export function Words({ text }: { text: string }) {
  return text.split(' ').map((word, i, all) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="w" style={{ '--i': i, '--n': all.length }}>
        <span>{word}</span>
      </span>
    </Fragment>
  ))
}
