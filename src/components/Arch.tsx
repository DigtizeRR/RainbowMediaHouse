/** The mark from the logo: three stripes and a dot. They draw themselves when the page opens. */
export function Arch() {
  return (
    <svg className="arch" viewBox="0 0 445 808" fill="none" strokeWidth="73" aria-hidden="true">
      <path pathLength="1" d="M37 808V341A304 304 0 0 1 341 37" />
      <path pathLength="1" d="M140 808V393A253 253 0 0 1 393 140" />
      <path pathLength="1" d="M246 808V445A199 199 0 0 1 445 246" />
      <circle cx="391" cy="415" r="50" />
    </svg>
  )
}
