/** Brand constants — the real single source of truth for white-label
 *  values. (A duplicate `config/brand.ts` used to sit alongside this and
 *  was imported by nothing; it was deleted during the SwisFX rebrand.)
 *
 *  Dashboard / in-app product name. */
export const BRAND_NAME = 'SwisFX';

/** Zustand persist key for UI preferences (theme, terminal layout). */
export const STORAGE_KEY_UI = 'swisscresta-ui';

/** Legacy localStorage keys from earlier brand iterations. The inline
 * migration shim in `app/layout.tsx` checks each in turn on first load
 * and copies the first match into `STORAGE_KEY_UI` so existing users
 * don't lose their saved layout/theme across rebrands.
 *
 * Order: most recent → oldest. Safe to drop entries once every live
 * user has hit the app at least once on the new brand and had their
 * preferences migrated. */
export const STORAGE_KEY_UI_LEGACY_KEYS = ['novafx-ui', 'fxartha-ui'] as const;

/** NOTE: the migration shim described above does NOT currently exist in
 *  app/layout.tsx. STORAGE_KEY_UI is therefore deliberately left as
 *  'swisscresta-ui' through the SwisFX rebrand — renaming it would reset
 *  every existing user's saved theme and terminal layout. The key is
 *  never shown to users. Rename it only alongside a real migration. */

/** @deprecated kept so existing imports compile; prefer
 *  STORAGE_KEY_UI_LEGACY_KEYS which surfaces the full chain. */
export const STORAGE_KEY_UI_LEGACY = STORAGE_KEY_UI_LEGACY_KEYS[0];
