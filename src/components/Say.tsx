import { Words } from './Words'

/** A large statement whose words light up while it scrolls through the screen. */
export function Say({ text }: { text: string }) {
  return (
    <section className="say">
      <p className="lit">
        <Words text={text} />
      </p>
    </section>
  )
}
