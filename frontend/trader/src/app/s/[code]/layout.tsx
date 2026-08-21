import type { ReactNode } from 'react'

export const metadata = {
  title: 'Shared Trade — SwisFX',
  description: 'A trader shared this position with you.',
  openGraph: {
    title: 'Shared Trade on SwisFX',
    description: 'View a position card a SwisFX trader shared.',
    type: 'website',
  },
}

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
