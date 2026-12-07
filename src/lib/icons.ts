import sharp from 'sharp';
import logoSvg from '../assets/logo.svg?raw';

/** ロゴの背景色 (logo.svg の <rect> と同じ)。余白と透過部分の塗りに使う */
const LOGO_BACKGROUND = '#000000';

/**
 * ロゴ (src/assets/logo.svg) を正方形に描画する。
 * ホーム画面のアイコンは透過させない (iOS は透過部分を黒や白で塗ってしまう) ので、背景色で不透明 (RGB) にする。
 * @param size 出力する一辺の px
 * @param scale ロゴが占める割合。1 未満にすると周りを背景色で埋める (maskable アイコンのセーフゾーン用)
 */
function renderLogo(size: number, scale: number) {
  const inner = Math.round(size * scale);
  const start = Math.floor((size - inner) / 2);
  const end = size - inner - start;

  // logo.svg は width/height="512" なので、512px で描画してから縮小する
  return sharp(Buffer.from(logoSvg))
    .resize(inner, inner)
    .flatten({ background: LOGO_BACKGROUND })
    .extend({ top: start, left: start, bottom: end, right: end, background: LOGO_BACKGROUND });
}

/** ロゴを正方形の PNG にする */
export function renderLogoPng(size: number, scale = 1): Promise<Buffer> {
  return renderLogo(size, scale).png({ compressionLevel: 9 }).toBuffer();
}

/** 複数サイズの PNG を格納した ICO ファイルを作る */
export async function renderLogoIco(sizes: number[]): Promise<Buffer> {
  // ICO の中の PNG は 32bit (RGBA) にしておくと古い環境でも確実に読める
  const images = await Promise.all(
    sizes.map((size) => renderLogo(size, 1).ensureAlpha().png({ compressionLevel: 9 }).toBuffer())
  );
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(sizes.length, 4);

  let offset = header.length;
  sizes.forEach((size, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, entry); // width (0 = 256)
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1); // height
    header.writeUInt16LE(1, entry + 4); // color planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(images[i].length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += images[i].length;
  });

  return Buffer.concat([header, ...images]);
}
