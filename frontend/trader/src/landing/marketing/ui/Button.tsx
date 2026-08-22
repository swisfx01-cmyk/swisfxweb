'use client'

import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { type ReactNode, type ButtonHTMLAttributes, type AnchorHTMLAttributes } from 'react'

type Variant = 'primary' | 'outline' | 'ghost' | 'hero'
type Size = 'sm' | 'md'

type CommonProps = {
  variant?: Variant
  /**
   * `md` is the page-level CTA; `sm` is the compact nav pill. Passing
   * `px-*`/`py-*` through `className` instead does NOT work — Tailwind
   * emits `px-3.5` before `px-7`, so the base wins whatever the
   * call-site asks for.
   */
  size?: Size
  href?: string
  children: ReactNode
  className?: string
  /**
   * Suppress the trailing arrow. For a button that does not navigate —
   * a submit, a filter toggle — where an arrow promises a destination
   * that does not exist.
   */
  noArrow?: boolean
}

type ButtonAsButton = CommonProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps>
type ButtonAsAnchor = CommonProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps>

export type ButtonProps = ButtonAsButton | ButtonAsAnchor

/**
 * Pill, always. The references use one button shape at two weights —
 * filled accent for the single primary action, hairline outline for
 * everything beside it — and the arrow is what marks the thing as a
 * departure rather than a label.
 *
 * `ghost` keeps no pill and no border: it is the inline text link that a
 * few pages use mid-paragraph, and giving it a shape would put a third
 * button weight on screens that already have two.
 */
const SIZES: Record<Size, string> = {
  sm: 'px-3.5 py-2 text-[13px]',
  md: 'px-7 py-3.5 text-sm',
}

/** The `hero` pill hugs its leading disc, so it sets its own padding. */
const HERO_PAD = 'py-1.5 pl-1.5 pr-7 text-sm'

/**
 * `hero` is the reference's CTA: a hairline pill with no fill, led by a
 * filled gradient disc holding the arrow. The arrow moves INSIDE the
 * disc, so this variant suppresses the trailing one the others carry —
 * two arrows on one button is a button pointing at itself.
 */
const STYLES: Record<Variant, string> = {
  primary:
    'bg-mkt-accent text-white hover:brightness-110 active:brightness-95 shadow-mkt-card hover:shadow-mkt-lift',
  outline:
    'border border-mkt-ink-primary/25 text-mkt-ink-primary hover:border-mkt-ink-primary hover:bg-mkt-ink-primary hover:text-white',
  ghost: 'text-mkt-ink-primary hover:text-mkt-accent',
  hero: 'border border-white/25 text-white hover:border-white/50 hover:bg-white/[0.06]',
}

export default function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    href,
    children,
    className = '',
    noArrow = false,
    ...rest
  } = props as CommonProps & Record<string, unknown>

  const base =
    'group inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap ' +
    'transition-[background-color,color,border-color,box-shadow,filter,transform] duration-200 ' +
    'hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transform-none ' +
    (variant === 'ghost'
      ? 'text-sm'
      : variant === 'hero'
        ? `rounded-full ${HERO_PAD}`
        : `rounded-full ${SIZES[size]}`)

  const classes = `${base} ${STYLES[variant] ?? STYLES.primary} ${className}`

  const body = variant === 'hero' ? (
    <>
      <span
        aria-hidden="true"
        className="mr-3.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FF7A18] via-mkt-accent to-[#A6141A] shadow-[0_0_24px_rgba(217,31,38,0.45)] transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none"
      >
        <ArrowRight className="size-5 text-white" strokeWidth={2.25} />
      </span>
      {children}
    </>
  ) : (
    <>
      {children}
      {!noArrow && (
        <ArrowUpRight
          aria-hidden="true"
          className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
          strokeWidth={2.25}
        />
      )}
    </>
  )

  if (href) {
    return (
      <a href={href} className={classes} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {body}
      </a>
    )
  }
  return (
    <button type="button" className={classes} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {body}
    </button>
  )
}
