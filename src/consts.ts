export const SITE = {
  name: 'Ultra-Coins',
  alternateName: 'ウルトラコインズ',
  tagline: 'Connect the world through networks...',
  description: 'Ultra-Coinsは、筑波大学 情報科学類生とOB・OGのための超正統派コンピューティング人材育成環境です。',
  /** ページ背景 (global.css の --color-bg) と同じ色にして、アドレスバーとページをつなげる */
  themeColor: '#282828',
} as const;

/** ブログは同じドメインの /blog/ で配信されている (ドメインは astro.config.mjs の site) */
export const BLOG_URL = new URL('/blog/', import.meta.env.SITE).href;

export const CONTACT_EMAIL = 'ultra@coins.tsukuba.ac.jp';

/** 活動場所と定例MT (学生会議)。「Ultra-Coinsとは」と「入室方法」の両方に出る */
export const MEETING = {
  room: '3D212',
  roomDetail: '第3エリア D棟 2階',
  weekday: '水曜',
  start: '18:30',
  duration: '約1時間',
} as const;

/** サイトのデザイン・制作者 (フッターのクレジットと twitter:creator に使う) */
export const AUTHOR = {
  name: 'Yuki Osada',
  url: 'https://yukiosada.work',
  twitter: '@yuki_osada0808',
} as const;

/**
 * src/assets/logo.svg から生成する PNG アイコン (/icons/<name>.png)。
 * scale はロゴが占める割合で、maskable アイコンは Android が円などに切り抜いても欠けないよう余白を付ける。
 */
export const ICONS = {
  'apple-touch-icon': { size: 180, scale: 1 },
  'icon-192': { size: 192, scale: 1 },
  'icon-512': { size: 512, scale: 1 },
  'icon-maskable-512': { size: 512, scale: 0.75 },
} as const satisfies Record<string, { size: number; scale: number }>;

export const iconPath = (name: keyof typeof ICONS) => `/icons/${name}.png`;

/** favicon.ico に格納するサイズ */
export const FAVICON_SIZES = [16, 32, 48];
