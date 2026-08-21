import type { ReactNode } from 'react'

export const metadata = {
  title: 'Sign In — SwisFX',
  description: 'Choose how to sign in to your SwisFX trading account.',
}

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
