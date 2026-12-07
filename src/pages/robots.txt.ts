import type { APIRoute } from 'astro';
import { BLOG_URL } from '../consts';

// robots.txt はドメインのルートのものしか読まれないので、同じドメインのブログのサイトマップもここで伝える
export const GET: APIRoute = ({ site }) => {
  const body = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${new URL('/sitemap.xml', site)}`,
    `Sitemap: ${new URL('sitemap.xml', BLOG_URL)}`,
    '',
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
