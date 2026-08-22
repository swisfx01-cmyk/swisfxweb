'use client'

import Eyebrow from './ui/Eyebrow'
import ExploreLink from './ui/ExploreLink'
import { HEADING_SECTION, HEADING_MUTED } from './ui/headings'
import { useLang } from '@/landing/i18n/LangProvider'

export default function Securities() {
  const { t } = useLang()
  return (
    <section
      className="relative isolate h-[646px] flex items-center bg-mkt-canvas bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: 'url(/assets/hero_banner1.png)' }}
    >
      {/* `hero_banner1.png` is a LIGHT photograph, and on the black home
          page the copy over it resolves to white — white on a pale banner
          is unreadable. This scrim is what keeps the band legible after
          the token flip; it is left-weighted so the right of the picture
          still shows through. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/55 to-black/10"
      />
      <div className="relative w-full mx-auto px-6 md:px-10 lg:px-16">
        <div className="max-w-2xl text-left">
          <Eyebrow>{t('securities.eyebrow')}</Eyebrow>
          <h2 className={`mt-4 ${HEADING_SECTION}`}>
            {t('securities.titleA')}{' '}
            <span className={HEADING_MUTED}>{t('securities.titleB')}</span>
          </h2>
          <p className="mt-6 text-base md:text-lg text-mkt-ink-secondary leading-relaxed">
            {t('securities.lead')}
          </p>
          <p className="mt-4 text-xs italic text-mkt-ink-secondary">{t('securities.regulated')}</p>
          <div className="mt-6 flex justify-start">
            <ExploreLink>{t('securities.explore')}</ExploreLink>
          </div>
        </div>
      </div>
    </section>
  )
}
