/**
 * Shared className tokens for marketing headings.
 *
 * Two changes from the versions these replace, both presentation-only —
 * the strings they wrap are untouched:
 *
 *  1. No `uppercase`. The references set headlines in sentence case at a
 *     large size with tight tracking; shouting a 12-word sentence in caps
 *     costs the reader the word-shapes they scan by, and at 72px it is
 *     the size that carries the emphasis, not the case.
 *  2. `font-display` is explicit. The family resolves to Space Grotesk,
 *     the grotesk already loaded by `styles/fonts.ts` — previously these
 *     inherited whatever the surrounding block happened to set.
 */

/** Standard section heading — the h2 that opens most bands. */
export const HEADING_SECTION =
  'font-display font-semibold tracking-[-0.03em] leading-[1.06] text-mkt-ink-primary ' +
  'text-[clamp(2rem,4.2vw,3.5rem)]'

/** Oversized statement type — hero headlines and full-bleed word marks. */
export const TEXT_DISPLAY =
  'font-display font-semibold tracking-[-0.035em] leading-[0.98] ' +
  'text-[clamp(2.75rem,6.5vw,6rem)]'

/**
 * The number in a stats block. Deliberately sets no colour: the one
 * call-site paints it accent red, and shipping a colour here would put
 * two text-colour utilities on the same element with the winner decided
 * by Tailwind's output order rather than by the call-site.
 */
export const TEXT_STAT =
  'font-display font-semibold tracking-[-0.04em] leading-[0.9] ' +
  'text-[clamp(2.75rem,5.5vw,4.5rem)]'

/**
 * The grey tail of a two-tone headline. Wrap the second half of the
 * phrase in a span carrying this and the sentence reads as one thought
 * with its emphasis at the front — the pattern both references lead on.
 */
export const HEADING_MUTED = 'text-mkt-ink-muted'
