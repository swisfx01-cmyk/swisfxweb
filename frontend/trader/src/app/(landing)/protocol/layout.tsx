import type { ReactNode } from 'react'

export const metadata = {
  title: 'SwisFX Protocol — Trading Infrastructure',
  description: 'The execution, settlement, and risk infrastructure behind SwisFX.',
}

export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
