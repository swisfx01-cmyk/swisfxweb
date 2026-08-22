'use client'

import Eyebrow from './ui/Eyebrow'
import ExploreLink from './ui/ExploreLink'
import { HEADING_SECTION, HEADING_MUTED } from './ui/headings'
import ScrollReveal from '@/landing/components/animations/ScrollReveal'
import { useLang } from '@/landing/i18n/LangProvider'

interface Coin {
  size: number
  top: string
  left?: string
  right?: string
}

const COINS: Coin[] = [
  { size: 56, top: '6%', left: '8%' },
  { size: 80, top: '20%', left: '14%' },
  { size: 44, top: '52%', left: '4%' },
  { size: 64, top: '70%', left: '18%' },
  { size: 72, top: '12%', right: '10%' },
  { size: 96, top: '40%', right: '6%' },
  { size: 56, top: '72%', right: '14%' },
]

export default function Crypto() {
  const { t } = useLang()
  return (
    <section className="bg-mkt-canvas">
      <div className="w-full mx-auto px-6 md:px-10 lg:px-16 py-section-tight">
        <ScrollReveal>
        <div className="relative bg-mkt-subtle rounded-3xl px-6 md:px-10 lg:px-16 py-section overflow-hidden">
          {COINS.map((coin, i) => (
            <div
              key={i}
              className="hidden md:block absolute rounded-full bg-gradient-to-br from-[#D91F26]/15 to-[#D91F26]/5 border border-[#D91F26]/15"
              style={{
                width: coin.size,
                height: coin.size,
                top: coin.top,
                left: coin.left,
                right: coin.right,
              }}
              aria-hidden="true"
            />
          ))}

          <div className="relative max-w-2xl mx-auto text-center">
            <Eyebrow>{t('crypto.eyebrow')}</Eyebrow>
            <h2 className={`mt-4 ${HEADING_SECTION}`}>
              {t('crypto.titleA')} <span className={HEADING_MUTED}>{t('crypto.titleB')}</span>
            </h2>
            <p className="mt-6 text-base md:text-lg text-mkt-ink-secondary leading-relaxed">
              {t('crypto.lead')}
            </p>
            <p className="mt-4 text-xs italic text-mkt-ink-secondary">{t('crypto.regulated')}</p>
            <div className="mt-6 flex justify-center">
              <ExploreLink>{t('crypto.explore')}</ExploreLink>
            </div>
          </div>
        </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
