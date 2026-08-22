import { type ReactNode } from 'react'

interface EyebrowProps {
  children: ReactNode
  className?: string
}

/**
 * The micro-label that precedes every section heading: a small accent
 * square, then the label in tracked-out uppercase.
 *
 * The square is the whole point. A run of grey uppercase labels down a
 * long page all reads as the same non-thing; one accent mark in front
 * turns each into a section marker, and it is the only place on these
 * pages where the brand red appears without being a call to action.
 * `aria-hidden`, because a decorative bullet announced before every
 * heading is noise.
 *
 * `inline-flex`, not `flex`: several call-sites sit inside a
 * `text-center` block and centre the label by inheritance. A block-level
 * flex row fills the width and pins the square to the left edge no
 * matter what the parent asked for.
 */
export default function Eyebrow({ children, className = '' }: EyebrowProps) {
  return (
    <p
      className={`inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-mkt-ink-secondary ${className}`}
    >
      <span
        aria-hidden="true"
        className="inline-block size-2 shrink-0 rounded-[2px] bg-mkt-accent"
      />
      {children}
    </p>
  )
}
