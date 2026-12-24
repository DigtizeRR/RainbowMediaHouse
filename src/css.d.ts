import 'react'

declare module 'react' {
  // Custom properties in `style`, used to hand content colours and stagger positions to the CSS.
  interface CSSProperties {
    [name: `--${string}`]: string | number | undefined
  }
}
