import type { MetadataRoute } from 'next'

/**
 * PWA manifest. Mobile "Add to home screen" prompts pick up the name,
 * icons, and theme colors from here.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SwisFX — Professional Trading Platform',
    short_name: 'SwisFX',
    description: 'Professional forex and CFD trading platform',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#D91F26',
    icons: [
      { src: '/marketing/swisfx_fevicon.png', sizes: 'any', type: 'image/png' },
    ],
  }
}
