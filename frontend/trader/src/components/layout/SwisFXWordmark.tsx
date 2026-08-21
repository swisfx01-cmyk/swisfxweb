import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const LOGO_SRC = '/marketing/swisfx-logo.png';

type Props = {
  href?: string;
  className?: string;
  /** Applied to the wordmark text (e.g. responsive sizes). */
  textClassName?: string;
  /** Default: sidebar / header. Rail: tiny terminal left bar. */
  variant?: 'default' | 'rail';
  /** Render the letter fallback instead of the logo image. Useful in
   *  contexts where the raster mark would clash (small badge embeds). */
  hideFlag?: boolean;
};


/**
 * Brand wordmark for dashboard chrome. Renders the SwisFX logo PNG
 * (1947x693, ratio 2.81) so the mark is identical across the app.
 *
 * Set `hideFlag` to fall back to the "sF" letter lockup where the
 * surrounding chrome already shows its own brand mark.
 */
export function SwisFXWordmark({
  href = '/dashboard',
  className,
  textClassName,
  variant = 'default',
  hideFlag = false,
}: Props) {
  if (variant === 'rail') {
    // Terminal-left-rail variant — only ~36px wide. Renders the brand
    // favicon PNG (same asset as the browser tab icon) so the mark is
    // consistent across the app. `hideFlag` is honoured as the
    // backwards-compatible "letter fallback" mode in case marketing
    // ever wants the S+C lockup again.
    return (
      <Link
        href={href}
        title="Trading home"
        className={cn(
          'flex items-center justify-center rounded-md hover:bg-bg-hover w-9 h-9 transition-colors',
          'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#D91F26]',
          className,
        )}
      >
        {hideFlag ? (
          <span className="inline-flex items-baseline font-bold tracking-tight text-base select-none">
            <span className="text-text-primary">s</span>
            <span className="text-[#D91F26]">FX</span>
          </span>
        ) : (
          <Image
            src="/marketing/swisfx_fevicon.png"
            alt="SwisFX"
            width={28}
            height={28}
            priority
            className="w-7 h-7 object-contain rounded-md"
          />
        )}
      </Link>
    );
  }

  // textClassName preserved for backward compatibility with callers
  // that previously controlled the inner text sizing. Now that the
  // wordmark renders the full logo image, those classes apply to the
  // outer link (e.g. extra margin) — they're a no-op on the image
  // height itself, which is driven by Tailwind h-* below.
  void textClassName;

  return (
    <Link
      href={href}
      aria-label="SwisFX home"
      className={cn(
        'inline-flex items-center min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D91F26]/60 focus-visible:rounded-md',
        className,
      )}
    >
      <Image
        src={LOGO_SRC}
        alt="SwisFX"
        width={220}
        height={78}
        priority
        className="h-9 sm:h-10 w-auto"
      />
    </Link>
  );
}
