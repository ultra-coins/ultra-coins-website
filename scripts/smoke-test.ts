// 本番と同じ nginx のコンテナ (docker compose up) に対して、各 URL の応答と、ブラウザでページが表示されることを確認する。
// agent-browser が必要 (nix develop に入っている)。別の場所で動いているサイトを試すときは、引数に URL を渡す。
import { spawnSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const ORIGIN = process.argv[2] ?? 'http://localhost:5000';
const START_TIMEOUT_MS = 30_000;
// agent-browser は 30 秒ほど応答がないと同じ命令を送り直して詰まるので、それより短くする
const BROWSER_TIMEOUT_MS = 20_000;

const PATHS = [
  { path: '/', status: 200, type: 'text/html', text: 'id="about"' },
  { path: '/404.html', status: 404, type: 'text/html', text: 'Ultra-Coins' },
  { path: '/smoke-test-not-found', status: 404, type: 'text/html', text: 'Ultra-Coins' },
  { path: '/robots.txt', status: 200, type: 'text/plain', text: 'Sitemap:' },
  { path: '/sitemap.xml', status: 200, type: 'xml', text: '<urlset' },
  { path: '/manifest.webmanifest', status: 200, type: 'application/manifest+json', text: 'Ultra-Coins' },
  { path: '/favicon.ico', status: 200, type: 'image/', text: '' },
  { path: '/icons/icon-192.png', status: 200, type: 'image/png', text: '' },
];

const waitForServer = async () => {
  const deadline = Date.now() + START_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      await fetch(ORIGIN);
      return;
    } catch {
      await sleep(500);
    }
  }
  throw new Error(`${ORIGIN} に接続できません`);
};

const report = (ok: boolean, message: string) => {
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${message}`);
  return ok;
};

const checkPath = async ({ path, status, type, text }: (typeof PATHS)[number]) => {
  const response = await fetch(`${ORIGIN}${path}`);
  const contentType = response.headers.get('content-type') ?? '';
  const ok = response.status === status && contentType.includes(type) && (await response.text()).includes(text);
  return report(ok, `${path} -> ${response.status} ${contentType} (期待: ${status} ${type})`);
};

const browser = (...args: string[]) =>
  spawnSync('agent-browser', args, {
    env: {
      ...process.env,
      // ほかのプロジェクトの起動テストと同時に動かしても、ブラウザを取り合わないようにする
      AGENT_BROWSER_SESSION: 'ultra-coins-website-smoke-test',
      AGENT_BROWSER_DEFAULT_TIMEOUT: `${BROWSER_TIMEOUT_MS}`,
    },
    stdio: 'inherit',
  }).status === 0;

/** JavaScript が動かないと、ローディング画面 (Loading.astro) がページを覆ったままになる */
const checkBrowser = () => {
  try {
    const shown =
      browser('open', ORIGIN) && browser('wait', '--fn', "document.querySelector('#loading.loaded') !== null");
    if (!shown) browser('console');
    return report(shown, 'ブラウザでローディング画面が消える');
  } finally {
    browser('close');
  }
};

await waitForServer();
const responses = await Promise.all(PATHS.map(checkPath));
const shown = checkBrowser();
process.exit(shown && responses.every(Boolean) ? 0 : 1);
