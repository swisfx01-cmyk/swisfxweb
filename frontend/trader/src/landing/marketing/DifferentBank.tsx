'use client'

import Image from 'next/image'
import Eyebrow from './ui/Eyebrow'
import ExploreLink from './ui/ExploreLink'
import { HEADING_SECTION, HEADING_MUTED } from './ui/headings'
import ScrollReveal from '@/landing/components/animations/ScrollReveal'
import { useLang } from '@/landing/i18n/LangProvider'

const CARD_KEYS = [
  { id: 'metals', href: '/precious-metals' },
  { id: 'currency', href: '/currency-pairs' },
  { id: 'cfds', href: '/cfds' },
] as const

export default function DifferentBank() {
  const { t } = useLang()
  return (
    <section className="bg-mkt-canvas">
      <div className="w-full px-6 md:px-10 lg:px-16 py-section">
        <ScrollReveal>
        <div className="bg-mkt-subtle rounded-3xl px-6 md:px-10 lg:px-16 py-14 md:py-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="md:col-span-5 order-2 md:order-1 flex justify-center md:justify-start">
              <div className="relative w-full max-w-[680px] aspect-[5/4]">
                <div
                  aria-hidden="true"
                  className="absolute inset-6 rounded-[2rem] bg-[#D91F26]/20 blur-3xl"
                />
                <Image
                  src="/assets/bull.png"
                  alt="SwisFX — bullish on your future"
                  fill
                  sizes="(max-width: 768px) 100vw, 680px"
                  className="relative object-contain drop-shadow-[0_28px_48px_rgba(233,78,27,0.28)]"
                />
              </div>
            </div>
            <div className="md:col-span-7 order-1 md:order-2">
              <h2 className={HEADING_SECTION}>
                {t('bank.titleA')} <span className={HEADING_MUTED}>{t('bank.titleB')}</span>
              </h2>
              <p className="mt-6 text-base md:text-lg text-mkt-ink-secondary leading-relaxed">
                {t('bank.lead')}
              </p>
              <p className="mt-4 text-base text-mkt-ink-secondary leading-relaxed">
                {t('bank.sub')}
              </p>
            </div>
          </div>

          <div className="mt-14">
            <Eyebrow>{t('bank.eyebrow')}</Eyebrow>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {CARD_KEYS.map((card) => (
                <div
                  key={card.id}
                  className="bg-mkt-surface rounded-2xl p-7 md:p-8 flex flex-col gap-4 border border-mkt-line shadow-mkt-card transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-1 hover:border-mkt-accent/40 hover:shadow-mkt-lift motion-reduce:hover:transform-none"
                >
                  <h3 className="text-xl md:text-2xl font-bold text-mkt-ink-primary">
                    {t(`bank.cards.${card.id}.title`)}
                  </h3>
                  <p className="text-sm text-mkt-ink-secondary leading-relaxed">
                    {t(`bank.cards.${card.id}.body`)}
                  </p>
                  <ExploreLink href={card.href} className="text-base mt-auto">
                    {t('bank.explore')}
                  </ExploreLink>
                </div>
              ))}
            </div>
          </div>
        </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
