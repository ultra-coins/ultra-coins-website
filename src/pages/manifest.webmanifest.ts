import type { APIRoute } from 'astro';
import { ICONS, SITE, iconPath } from '../consts';

// Android の「ホーム画面に追加」などで使われる。PWA ではないので display は既定 (browser) のまま
export const GET: APIRoute = () => {
  const icon = (name: keyof typeof ICONS, purpose: 'any' | 'maskable') => ({
    src: iconPath(name),
    sizes: `${ICONS[name].size}x${ICONS[name].size}`,
    type: 'image/png',
    purpose,
  });

  const manifest = {
    name: SITE.name,
    short_name: SITE.name,
    description: SITE.description,
    lang: 'ja',
    start_url: '/',
    theme_color: SITE.themeColor,
    background_color: SITE.themeColor,
    icons: [icon('icon-192', 'any'), icon('icon-512', 'any'), icon('icon-maskable-512', 'maskable')],
  };

  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { 'Content-Type': 'application/manifest+json' },
  });
};
