'use client'

import { Facebook, Youtube, Linkedin, Instagram, Twitter, Twitch, Music2 } from 'lucide-react'
import { TEXT_DISPLAY } from './ui/headings'
import ScrollReveal from '@/landing/components/animations/ScrollReveal'
import { useLang } from '@/landing/i18n/LangProvider'

const SOCIALS = [
  { Icon: Facebook, label: 'Facebook' },
  { Icon: Youtube, label: 'YouTube' },
  { Icon: Linkedin, label: 'LinkedIn' },
  { Icon: Music2, label: 'TikTok' },
  { Icon: Instagram, label: 'Instagram' },
  { Icon: Twitch, label: 'Twitch' },
  { Icon: Twitter, label: 'Twitter / X' },
] as const

export default function FollowUs() {
  const { t } = useLang()
  return (
    <section className="bg-mkt-canvas">
      <div className="w-full mx-auto px-6 md:px-10 lg:px-16 py-section text-center">
        <ScrollReveal>
        <h2 className={`${TEXT_DISPLAY} text-[#D91F26] leading-none`}>{t('follow.title')}</h2>
        <div className="mt-10 flex flex-wrap justify-center gap-3 md:gap-4">
          {SOCIALS.map(({ Icon, label }) => (
            <a
              key={label}
              href="#"
              aria-label={label}
              className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-mkt-ink-primary text-mkt-ink-inverse flex items-center justify-center transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-mkt-accent hover:text-white motion-reduce:hover:transform-none"
            >
              <Icon className="w-4 h-4 md:w-5 md:h-5" strokeWidth={2} />
            </a>
          ))}
        </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
