'use client'

import { createContext, useCallback, useContext, type ReactNode } from 'react'
import { dict } from './dict'

/**
 * The marketing site is English-only.
 *
 * It used to default to French and restore whatever language the visitor
 * had previously picked from `localStorage`. Both are gone: the picker
 * was removed from the navbar, and a stored `fr` with no control to
 * change it would have stranded returning visitors in a language they
 * could no longer switch out of.
 *
 * `t()` stays — forty components call it, and the English strings are
 * the source of truth in `dict.en`. The other dictionaries are still in
 * `dict.ts`, unreferenced; re-enabling a language means restoring the
 * picker and the `lang` state here, not re-translating anything.
 */
interface LangContextValue {
  t: (key: string) => string
}

const LangContext = createContext<LangContextValue | undefined>(undefined)

function resolveKey(tree: Record<string, unknown>, key: string): string | undefined {
  const parts = key.split('.')
  let cur: unknown = tree
  for (const p of parts) {
    if (cur && typeof cur === 'object' && p in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[p]
    } else {
      return undefined
    }
  }
  return typeof cur === 'string' ? cur : undefined
}

export function LangProvider({ children }: { children: ReactNode }) {
  // Returns the key itself when a string is missing, which is the same
  // behaviour as before and makes a gap visible on the page rather than
  // rendering an empty element.
  const t = useCallback((key: string): string => resolveKey(dict.en, key) ?? key, [])

  return <LangContext.Provider value={{ t }}>{children}</LangContext.Provider>
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext)
  if (!ctx) {
    throw new Error('useLang must be used within a LangProvider')
  }
  return ctx
}
