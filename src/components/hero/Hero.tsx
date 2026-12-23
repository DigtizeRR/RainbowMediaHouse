import { useRef } from 'react'
import deskBow from '../../assets/hero/desk-bow.webp'
import deskFg from '../../assets/hero/desk-fg.webp'
import deskSky from '../../assets/hero/desk-sky.webp'
import deskTv from '../../assets/hero/desk-tv.webp'
import mobBow from '../../assets/hero/mob-bow.webp'
import mobFg from '../../assets/hero/mob-fg.webp'
import mobSky from '../../assets/hero/mob-sky.webp'
import poster from '../../assets/hero/reel-poster.jpg'
import showreel from '../../assets/film/showreel.mp4'
import { hero } from '../../content/site'
import { useHeroCamera } from '../../hooks/useHeroCamera'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useShowreel } from './useShowreel'

function Layer({ name, tall, wide }: { name: string; tall: string; wide: string }) {
  return (
    <picture className={name}>
      <source media="(max-aspect-ratio: 9/10)" srcSet={tall} />
      <img src={wide} alt="" />
    </picture>
  )
}

export function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  const reelRef = useRef<HTMLVideoElement>(null)
  const still = useReducedMotion()
  useHeroCamera(heroRef, still)
  const film = useShowreel(heroRef, reelRef, still)

  return (
    <section ref={heroRef} className={still ? 'hero still' : 'hero'} id="hero" aria-labelledby="h1">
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
              src={showreel}
              poster={poster}
              muted
              loop
              playsInline
              autoPlay={!still}
              preload="auto"
              aria-label={hero.filmLabel}
              {...film.events}
            />
          </div>
        </div>
        <div className="cam front" role="img" aria-label={hero.sceneLabel}>
          <Layer name="fg" tall={mobFg} wide={deskFg} />
          {/* Sharper television for the wide picture. Lazy: hidden on tall screens, so phones never download it. */}
          <img className="detail" src={deskTv} alt="" loading="lazy" />
        </div>
        <div className="copy">
          <h1 id="h1">
            <span>{hero.title.first}</span>{' '}
            <span>
              {hero.title.second} <i className="br">{hero.title.last}</i>
            </span>
          </h1>
          <p>{hero.sub}</p>
          <div className="cta">
            <a className="btn solid" href="#work">
              Explore our work
            </a>
            <button className="btn" type="button" onClick={film.show}>
              Play our film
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
