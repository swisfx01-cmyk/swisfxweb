import { type ReactNode } from 'react'

interface SectionShellProps {
  children: ReactNode
  /** Inner container width — `wide` keeps the marketing default, `narrow` is a 5xl reading column. */
  width?: 'wide' | 'narrow'
  /** Section background override. Defaults to white. */
  bg?: string
  /**
   * Vertical rhythm. `default` is the site-wide section beat; `tight`
   * is for a band that continues the thought above it rather than
   * starting a new one; `none` hands padding back to the caller.
   */
  rhythm?: 'default' | 'tight' | 'none'
  className?: string
}

/**
 * Shared section + container wrapper used by every marketing page section.
 *
 * It now owns the vertical rhythm as well as the gutter. Sections used to
 * each pick their own `py-16` / `py-20` / `py-24` / `py-28`, which is why
 * scrolling the page never settled into a beat — every band announced
 * itself at a slightly different distance. One clamped value, set in
 * `marketing.css` and scaling continuously with the viewport, means the
 * whitespace between two sections is the same whitespace everywhere.
 */
const RHYTHM: Record<NonNullable<SectionShellProps['rhythm']>, string> = {
  default: 'py-section',
  tight: 'py-section-tight',
  none: '',
}

export default function SectionShell({
  children,
  width = 'wide',
  bg = 'bg-white',
  rhythm = 'default',
  className = '',
}: SectionShellProps) {
  const container =
    width === 'narrow' ? 'max-w-5xl mx-auto px-6' : 'w-full mx-auto px-6 md:px-10 lg:px-16'
  return (
    <section className={`${bg} ${className}`}>
      <div className={`${container} ${RHYTHM[rhythm]}`}>{children}</div>
    </section>
  )
}
