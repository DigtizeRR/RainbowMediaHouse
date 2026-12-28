import { useRef } from 'react'
import cloudLeft from '../../assets/hero/cloud-left.webp'
import cloudRight from '../../assets/hero/cloud-right.webp'
import deskBow from '../../assets/hero/desk-bow.webp'
import deskFg from '../../assets/hero/desk-fg.webp'
import deskSky from '../../assets/hero/desk-sky.webp'
import deskTv from '../../assets/hero/desk-tv.webp'
import mobBow from '../../assets/hero/mob-bow.webp'
import mobFg from '../../assets/hero/mob-fg.webp'
import mobSky from '../../assets/hero/mob-sky.webp'
import type { Content } from '../../content/schema'
import { useHeroCamera } from '../../hooks/useHeroCamera'
import { useMedia, useReducedMotion } from '../../hooks/useReducedMotion'
import { useWind } from '../../hooks/useWind'
import { HILL_TALL, HILL_WIDE } from './hill'
import { useShowreel } from './useShowreel'

function Layer({ name, tall, wide }: { name: string; tall: string; wide: string }) {
  return (
    <picture className={name}>
      <source media="(max-aspect-ratio: 9/10)" srcSet={tall} />
      <img src={wide} alt="" />
    </picture>
  )
}

/** The text in the clouds, with one word in the colours of the logo, letter by letter. */
function Opening({ text, accent }: { text: string; accent: string }) {
  const at = accent ? text.indexOf(accent) : -1
  if (at < 0) return text
  return (
    <>
      {text.slice(0, at)}
      <span className="sr">{accent}</span>
      <span className="accent" aria-hidden="true">
        {[...accent].map((letter, i) => (
          <i key={i}>{letter}</i>
        ))}
      </span>
      {text.slice(at + accent.length)}
    </>
  )
}

export function Hero({ hero }: { hero: Content['home']['hero'] }) {
  const heroRef = useRef<HTMLElement>(null)
  const reelRef = useRef<HTMLVideoElement>(null)
  const hillRef = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  useHeroCamera(heroRef, still)
  useWind(hillRef, useMedia('(max-aspect-ratio: 9/10)') ? HILL_TALL : HILL_WIDE)
  const film = useShowreel(heroRef, reelRef, still)

  return (
    <section ref={heroRef} className={still ? 'hero still' : 'hero cloudy'} id="hero" aria-labelledby="h1">
      <div className="stage">
        <div className="cam back" aria-hidden="true">
          <Layer name="sky" tall={mobSky} wide={deskSky} />
          <Layer name="bow" tall={mobBow} wide={deskBow} />
        </div>
        <div className="shade" aria-hidden="true" />
        <div className="film">
          <div className="film-in">
            <video
              ref={reelRef}
              src={hero.film}
              poster={hero.poster.src}
              muted
              loop
              playsInline
              preload="none"
              aria-label={hero.filmLabel}
              {...film.events}
            />
          </div>
        </div>
        <div ref={hillRef} className="cam front" role="img" aria-label={hero.sceneLabel}>
          <Layer name="fg" tall={mobFg} wide={deskFg} />
          {/* Sharper television for the wide picture. Lazy: hidden on tall screens, so phones never download it. */}
          <img className="detail" src={deskTv} alt="" loading="lazy" />
        </div>
        <div className="clouds" aria-hidden="true">
          <img className="left" src={cloudLeft} alt="" fetchPriority="high" />
          <img className="right" src={cloudRight} alt="" fetchPriority="high" />
        </div>
        <div className="opening">
          <p>
            <Opening text={hero.opening} accent={hero.accent} />
          </p>
          {hero.openingLine && <p>{hero.openingLine}</p>}
        </div>
        <div className="copy">
          <h1 id="h1">
            <span>{hero.first}</span>{' '}
            <span>
              {hero.second} <i className="br">{hero.last}</i>
            </span>
          </h1>
          <p>{hero.sub}</p>
          <div className="cta">
            <a className="btn solid" href="/work/">
              {hero.workButton}
            </a>
            <button className="btn" type="button" onClick={film.show}>
              {hero.filmButton}
            </button>
          </div>
        </div>
        <p className="hint" aria-hidden="true">
          {hero.hint}
        </p>
        <div className="filmbar">
          <button className="btn" type="button" onClick={film.togglePlay}>
            {film.paused ? 'Play' : 'Pause'}
          </button>
          <button className="btn" type="button" aria-pressed={!film.muted} onClick={film.toggleSound}>
            {film.muted ? 'Sound on' : 'Sound off'}
          </button>
        </div>
      </div>
    </section>
  )
}
