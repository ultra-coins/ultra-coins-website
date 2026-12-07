// @ts-check
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, fontProviders } from 'astro/config';

/**
 * サイトで使う文字 (src/ のソースに含まれるすべての文字)。
 * 日本語フォントは文字数が多く、Google Fonts は約 120 個のファイルに分けて配信するため、
 * 使う文字だけに絞ったフォントを作ってもらい、@font-face の数とダウンロード量を減らす。
 * 文章を書き換えても、ビルドし直せば自動で追従する。
 * ビルド時に作られる数字 (フッターの年など) はソースに無いことがあるので、0〜9 は常に含める。
 */
const srcDir = fileURLToPath(new URL('./src/', import.meta.url));
const sourceGlyphs = [
  ...new Set([
    ...'0123456789',
    ...readdirSync(srcDir, { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.(astro|ts|css|md|mdx)$/.test(file))
      .flatMap((file) => [...readFileSync(join(srcDir, file), 'utf8')])
      .filter((char) => char.trim() !== ''),
  ]),
];

// https://astro.build/config
export default defineConfig({
  site: 'https://ultra.coins.tsukuba.ac.jp',
  // どちらもゴシック体なので、読み込み中の代替フォントも sans-serif にする (Astro が字幅を合わせてレイアウトのずれを抑える)
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Krona One',
      cssVariable: '--font-krona',
      weights: [400],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Sawarabi Gothic',
      cssVariable: '--font-sawarabi',
      weights: [400],
      fallbacks: ['sans-serif'],
      options: { experimental: { glyphs: sourceGlyphs } },
    },
  ],
});
