'use client'

import Image from 'next/image'
import Button from './ui/Button'
import { useLang } from '@/landing/i18n/LangProvider'

/**
 * Hero — the photograph, scaled back and pinned bottom-right on black.
 *
 * The section's aspect ratio IS the file's (1672/941), so `object-cover`
 * has nothing to crop and nothing to letterbox. That is the only way to
 * get the reference's look with this asset:
 *
 *   `object-cover` on a viewport-shaped box crops ~18% of the height —
 *   the runner's head goes behind the navbar and his feet are cut off.
 *
 *   `object-contain` fits the whole frame but draws a visible rectangle.
 *   The picture's content reaches its own edges (measured: the wet floor
 *   along the bottom peaks at luminance 68, the smoke on the right at
 *   111), so the "invisible black bars" idea does not survive contact
 *   with the file — the boundary reads as a pasted-in box.
 *
 *   Matching the ratio avoids both, and shrinking from there is only
 *   safe toward the bottom-right: the floor (68) and the smoke (111)
 *   must stay flush with an edge or the cut shows, while the top (6) and
 *   left (15) are black and can be given as much room as the composition
 *   wants. The smoke edge is held off the right and faded, which is what
 *   lets the runner sit at x 60-92% rather than hard against the frame.
 *
 * Phones keep a viewport-height section and pan the crop to the runner,
 * because a 16:9 band on a tall screen is a letterbox strip.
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
      {/* The picture is scaled back and pinned to the bottom, so the wet
          floor still meets the section's bottom edge. The black it leaves
          above and to the left costs nothing: those edges of the file are
          already black (measured luminance 6 and 15), so the join cannot
          be seen. The right edge is the exception — the smoke runs bright
          to the frame (111) — so it is held off the right and that one
          edge is faded out below. */}
      <div className="absolute inset-0 md:inset-auto md:bottom-0 md:right-[4%] md:h-[88%] md:aspect-[1672/941]">
        <Image
          src="/assets/homepage.png"
          alt=""
          fill
          priority
          sizes="(max-width: 768px) 100vw, 85vw"
          className="object-cover object-[72%_45%] md:object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[12%] bg-gradient-to-l from-black to-transparent md:block"
        />
      </div>

      {/* The left of the frame is already black; this only guarantees
          contrast where the streaks reach across on narrow screens. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-black via-black/45 to-transparent md:via-black/15 md:to-40%"
      />

      <div className="absolute inset-0 z-10 flex items-center px-6 pt-16 md:px-12 md:pt-8 lg:px-20">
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
