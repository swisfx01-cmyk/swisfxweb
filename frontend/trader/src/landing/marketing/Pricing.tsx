'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import Eyebrow from './ui/Eyebrow'
import ExploreLink from './ui/ExploreLink'
import { HEADING_SECTION, HEADING_MUTED, TEXT_STAT } from './ui/headings'
import ScrollReveal from '@/landing/components/animations/ScrollReveal'
import { useLang } from '@/landing/i18n/LangProvider'

const CARD_IDS = ['c1', 'c2', 'c3'] as const

export default function Pricing() {
  const { t } = useLang()
  return (
    <section className="bg-mkt-canvas">
      <div className="w-full mx-auto px-6 md:px-10 lg:px-16 py-section">
        <ScrollReveal>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="bg-mkt-subtle rounded-3xl px-8 py-14 md:py-20 flex flex-col items-center justify-center text-center">
            <div className="text-2xl md:text-3xl font-extrabold text-mkt-ink-primary">
              {t('pricing.from')}
            </div>
            <div className={`${TEXT_STAT} text-[#D91F26] mt-2 leading-none`}>1.1</div>
            <div className="text-xl md:text-2xl font-extrabold text-mkt-ink-primary mt-2">
              {t('pricing.pips')}
            </div>
          </div>

          <div>
            <Eyebrow>{t('pricing.eyebrow')}</Eyebrow>
            <h2 className={`mt-4 ${HEADING_SECTION}`}>
              {t('pricing.titleA')}{' '}
              <span className={HEADING_MUTED}>{t('pricing.titleB')}</span>
            </h2>
            <p className="mt-6 text-base md:text-lg text-mkt-ink-secondary leading-relaxed">
              {t('pricing.lead')}
            </p>
            <p className="mt-3 text-sm text-mkt-ink-secondary">{t('pricing.sub')}</p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {CARD_IDS.map((id) => (
                <div
                  key={id}
                  className="bg-mkt-surface border border-mkt-line shadow-mkt-card transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-1 hover:border-mkt-accent/40 hover:shadow-mkt-lift motion-reduce:hover:transform-none rounded-2xl p-5 flex flex-col gap-3"
                >
                  <h3 className="text-sm font-bold text-mkt-ink-primary leading-snug">
                    {t(`pricing.cards.${id}.t`)}
                  </h3>
                  <p className="text-xs text-mkt-ink-secondary leading-relaxed">
                    {t(`pricing.cards.${id}.b`)}
                  </p>
                  <ExploreLink className="mt-auto">{t('pricing.explore')}</ExploreLink>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                aria-label="Previous"
                className="w-9 h-9 rounded-full border border-mkt-line flex items-center justify-center text-mkt-ink-primary hover:bg-mkt-subtle transition-colors"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={2.5} />
              </button>
              <button
                type="button"
                aria-label="Next"
                className="w-9 h-9 rounded-full bg-mkt-accent text-white flex items-center justify-center hover:brightness-110 transition-colors"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
