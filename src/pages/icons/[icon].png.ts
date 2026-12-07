import type { APIRoute, GetStaticPaths } from 'astro';
import { renderLogoPng } from '../../lib/icons';
import { ICONS } from '../../consts';

export const getStaticPaths = (() =>
  Object.entries(ICONS).map(([icon, { size, scale }]) => ({
    params: { icon },
    props: { size, scale },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ size: number; scale: number }> = async ({ props }) =>
  new Response(new Uint8Array(await renderLogoPng(props.size, props.scale)), {
    headers: { 'Content-Type': 'image/png' },
  });
