'use client'

import Image from 'next/image'
import Button from './ui/Button'
import { useLang } from '@/landing/i18n/LangProvider'

/**
 * Hero — the photograph, on black.
 *
 * Two crops of the same scene, one per orientation. Neither carries
 * `priority`: that would emit a preload link for BOTH files (~3.7 MB
 * combined) on every visit regardless of viewport. next/image defaults
 * to `loading="lazy"`, and a lazy image inside a `display:none` branch
 * is never fetched at all, so exactly one of these downloads. Being
 * above the fold, the matching one still starts immediately — it just
 * does not get a preload hint.
 *
 * Desktop: the section is sized to the landscape file so `object-cover`
 * has nothing to crop and nothing to letterbox. Neither fit mode works
 * on a viewport-shaped box — cover loses ~18% of the height (the
 * runner's head ends up behind the navbar), and contain draws a visible
 * rectangle, because the picture's content reaches its own edges (the
 * wet floor along the bottom measures luminance 68, the smoke on the
 * right 111). From there it is scaled back and pinned bottom-right, so
 * the only black it leaves is against the edges that are already black
 * (top 6, left 15). The smoke edge is held off the right and faded.
 *
 * Mobile: the portrait crop, with the copy in the black band at the top
 * of the frame rather than centred over the runner.
 *
 * All three headline lines are the ones that were already here.
 */
export default function Hero() {
  const { t } = useLang()
  // Negative top margin = the sticky header's flow height, so the nav
  // sits ON the image the way the reference does, without moving the
  // component out of `(landing)/layout.tsx` where ~30 routes mount it.
  return (
    <section className="relative -mt-16 min-h-[88svh] overflow-hidden bg-black md:-mt-[68px] md:aspect-[1672/860] md:min-h-0">
      {/* Portrait crop — phones only. */}
      <div className="absolute inset-0 md:hidden">
        <Image
          src="/assets/homepage-mobile.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>

      {/* Landscape crop — md and up. */}
      <div className="absolute bottom-0 right-[4%] hidden aspect-[1672/941] h-[88%] md:block">
        <Image
          src="/assets/homepage.png"
          alt=""
          fill
          sizes="85vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[12%] bg-gradient-to-l from-black to-transparent"
        />
      </div>

      {/* Scrims: down the frame on a phone, where the copy sits above the
          runner; across it on desktop, where the copy sits beside him. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black via-black/70 to-transparent md:hidden"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-gradient-to-r from-black via-black/15 to-transparent to-40% md:block"
      />

      <div className="absolute inset-0 z-10 flex flex-col items-start justify-start px-6 pt-28 md:justify-center md:px-12 md:pt-8 lg:px-20">
        <div className="max-w-2xl">
          <h1 className="font-display font-semibold leading-[1.06] tracking-[-0.03em] text-[clamp(2rem,3.9vw,4rem)]">
            <span className="text-white">{t('hero.headlineA')}</span>
            <br />
            <span className="text-white/45">{t('hero.headlineB')}</span>
            <br />
            <span className="text-white/45">{t('hero.headlineC')}</span>
          </h1>

          <p className="mt-7 max-w-sm text-[15px] leading-relaxed text-white/55">
            {t('hero.sub')}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Button variant="hero" href="/auth/register">
              {t('hero.ctaOpen')}
            </Button>
            <Button
              variant="ghost"
              href="/demo-account"
              className="text-white/70 underline-offset-8 hover:text-white hover:underline"
            >
              {t('hero.ctaDemo')}
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
