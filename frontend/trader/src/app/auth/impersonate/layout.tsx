import type { ReactNode } from 'react'

export const metadata = {
  title: 'Impersonate — SwisFX',
  description: 'Operator impersonation handoff.',
  robots: { index: false, follow: false },
}

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
