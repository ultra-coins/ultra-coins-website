import type { APIRoute } from 'astro';
import { renderLogoIco } from '../lib/icons';
import { FAVICON_SIZES } from '../consts';

// ブラウザやクローラーは <link> が無くても /favicon.ico を取りに来るので、ルートに置く
export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await renderLogoIco(FAVICON_SIZES)), {
    headers: { 'Content-Type': 'image/x-icon' },
  });
