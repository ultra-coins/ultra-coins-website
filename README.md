# Ultra-Coins の Website

[![deploy](https://github.com/ultra-coins/ultra-coins-website/actions/workflows/deploy.yaml/badge.svg?branch=main)](https://github.com/ultra-coins/ultra-coins-website/actions/workflows/deploy.yaml)
[![Astro](https://img.shields.io/badge/Astro-BC52EE?logo=astro&logoColor=white)](https://astro.build/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![pnpm](https://img.shields.io/badge/pnpm-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![nginx](https://img.shields.io/badge/nginx-009639?logo=nginx&logoColor=white)](https://nginx.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![Nix](https://img.shields.io/badge/Nix-5277C3?logo=nixos&logoColor=white)](https://nixos.org/)
[![Prettier](https://img.shields.io/badge/Prettier-F7B93E?logo=prettier&logoColor=black)](https://prettier.io/)

このレポジトリは、Ultra-Coins のウェブサイト (https://ultra.coins.tsukuba.ac.jp/) として機能します。

ウェブサイトは [Astro](https://astro.build/) で作られた静的サイトで、ビルド結果を nginx のコンテナで配信しています。

## DeepWiki

> [!WARNING]
> 生成されたdeepwikiの内容の正確性は、検証していません。

https://deepwiki.com/ultra-coins/ultra-coins-website/

## 環境の Setup

### 非 Nix ユーザーの場合

Node.js と pnpm、[gitleaks](https://github.com/gitleaks/gitleaks) (コミット時のチェックで使います) をインストールしてください。
pnpm のバージョンは `package.json` の `packageManager` で固定されているので、corepack を使うと自動で揃います。

```shell
corepack enable
```

その後、以下のコマンドをレポジトリのルートで実行してください。

```shell
pnpm i
```

### Nix ユーザーの場合 (flake を利用できる場合)

```shell
nix develop -c $SHELL
pnpm i
```

## コミット時のチェック (pre-commit)

[lefthook](https://lefthook.dev/) により、コミット時に以下が自動で実行されます。1 つでも失敗すると、コミットは中断されます。フックは `pnpm i` の実行時に登録されます。設定は [`lefthook.yml`](./lefthook.yml) にあります。

| 名前        | 内容                                                                                |
| ----------- | ----------------------------------------------------------------------------------- |
| `build`     | ビルドが通るかの確認                                                                |
| `fmt`       | コミット対象のファイルを Prettier で整形 (整形した結果は自動でコミットに含まれます) |
| `gitleaks`  | コミット対象に API キーなどの秘密情報が含まれていないかの確認                       |
| `typecheck` | 型チェック (`astro check`)                                                          |

コミットせずに実行する場合は、対象のファイルを `git add` してから以下を実行してください。

```shell
pnpm lefthook run pre-commit
```

## コマンド

| コマンド          | 内容                                                                           |
| ----------------- | ------------------------------------------------------------------------------ |
| `pnpm dev`        | 開発サーバーを立ち上げる (http://localhost:4321)                               |
| `pnpm build`      | `dist/` に静的サイトをビルドする                                               |
| `pnpm preview`    | ビルド結果をローカルで確認する                                                 |
| `pnpm check`      | `astro check` による型チェックと Prettier の整形チェック (CI でも実行されます) |
| `pnpm format`     | Prettier でコードを整形する                                                    |
| `pnpm test:smoke` | 下の Docker で配信しているサイトの起動テスト (CI でも実行されます)             |

Docker でビルド・配信を確認する場合は、以下を実行すると http://localhost:5000 で見られます。

```shell
docker compose up --build
```

## UI のチェック

Nix の開発環境には [agent-browser](https://github.com/vercel-labs/agent-browser) が入っています。`pnpm build && pnpm preview` で立ち上げたサイトを、ブラウザを自動操作して確認できます。

```shell
agent-browser open http://localhost:4321/
agent-browser snapshot              # アクセシビリティツリー (読み上げ時の構造) を確認
agent-browser screenshot --full page.png
agent-browser set device "iPhone 14" # スマホ表示
agent-browser errors                # JavaScript のエラー
```

> [!NOTE]
> NixOS では agent-browser が自動でダウンロードする Chrome が起動しないので、`AGENT_BROWSER_EXECUTABLE_PATH` にシステムの Chrome / Chromium のパスを指定してください。

## ディレクトリ構成

```text
src/
├── assets/          # 画像 (astro:assets で最適化される)
│   ├── light-cable.svg     # ファーストビューの光ケーブルの装飾
│   ├── logo.svg            # ロゴ。favicon・ホーム画面アイコンはここから生成される
│   ├── og-image.png        # SNS カード画像の元画像 (ビルド時に 1200×630 に変換)
│   ├── ultra-coins.webp    # 「Ultra-Coinsとは」のポスター (ビルド時に AVIF / WebP の各サイズに変換)
│   └── photos/             # 「活動例」の写真・スクリーンショット
├── components/      # ページを構成するコンポーネント
│   ├── Section.astro       # 見出し付きセクションの共通部品
│   ├── Photo.astro         # キャプション付き写真の共通部品 (AVIF / WebP)
│   ├── FirstView.astro     # ファーストビュー
│   ├── Introduction.astro  # Ultra-Coinsとは (概要・人数・ブログへのリンク)
│   ├── BlogLink.astro      # ブログへのリンクカード
│   ├── Features.astro      # Ultra-Coinsの特徴
│   ├── Activities.astro    # 活動例
│   ├── Flow.astro          # 入室方法 (タイムライン)
│   ├── Header.astro        # エラーページのヘッダー
│   ├── Footer.astro
│   └── Loading.astro
├── layouts/
│   ├── Layout.astro       # <head> (メタ情報・OGP・フォント) とフッターを含む全体の枠
│   └── ErrorLayout.astro  # 404 / 500 ページ共通のレイアウト
├── lib/
│   └── icons.ts     # ロゴから PNG / ICO を作る処理
├── pages/
│   ├── index.astro, 404.astro, 500.astro
│   ├── favicon.ico.ts           # /favicon.ico
│   ├── icons/[icon].png.ts      # /icons/*.png (apple-touch-icon, Android 用)
│   ├── manifest.webmanifest.ts  # /manifest.webmanifest
│   ├── robots.txt.ts            # /robots.txt (ブログのサイトマップも案内する)
│   └── sitemap.xml.ts           # /sitemap.xml
├── styles/
│   └── global.css   # 色・幅などのデザイントークン (CSS 変数) と全体のスタイル
└── consts.ts        # サイト名・説明文・ブログ URL・連絡先・活動場所と定例MT・アイコンのサイズなどの定数
nginx/nginx.conf     # 本番コンテナの nginx 設定
```

## 編集するときのポイント

- **文言・URL・メールアドレス**: 複数箇所で使うものは `src/consts.ts` にまとめています。
- **色・余白**: `src/styles/global.css` の `:root` にある CSS 変数を使ってください。`--color-brand` はロゴの黄色で、アクセントの線や点と、hover / focus など操作に反応する部分に使います (光ケーブルのオレンジは `light-cable.svg` の中の色です)。小見出しなどの左の黄色い縦線は、ユーティリティクラス `.accent-bar` で付けられます。
- **文字**: 文字は白 (`--color-text`) で、サイズも本文と同じに統一しています (`h3` も本文と同じサイズ)。大きいのはセクション見出し (`h2`) とファーストビューだけで、少し目立たせたい文字には `--font-size-emphasis` を使います。灰色 (`--color-text-muted`) は入室方法の STEP 番号にだけ使っています。
- **活動場所・定例MT**: 部屋や曜日・時間は `src/consts.ts` の `MEETING` にまとめてあり、「Ultra-Coinsとは」と「入室方法」の両方に反映されます。
- **人数**: 「Ultra-Coinsとは」の人数は `src/components/Introduction.astro` にあります。更新したら、同じファイルの `MEMBERS_AS_OF` (「2026年12月時点」など) も変えてください。
- **フォント**: Astro の [Fonts API](https://docs.astro.build/en/guides/fonts/) で Google Fonts (Krona One / Sawarabi Gothic) をビルド時にダウンロードし、自サイトから配信しています。設定は `astro.config.mjs` の `fonts` にあり、ページ全体の書体は Sawarabi Gothic (`body` に指定) で、英字のタイトルなど Krona One にしたい部分にだけユーティリティクラス `.font-krona` を付けます。CSS からは `var(--font-krona)` / `var(--font-sawarabi)` でも使えます。Sawarabi Gothic (日本語) は、`src/` のソースに含まれる文字だけに絞ったフォントを作っています (ファイル数・サイズを大幅に減らすため)。`src/` の外 (外部 API など) から日本語の文章を持ってきて表示する場合は、`astro.config.mjs` の `sourceGlyphs` にその文字を加えてください。文字の一覧は設定を読み込むときに作るので、`pnpm dev` の実行中に新しい漢字などを書き足した場合は、開発サーバーを再起動すると反映されます。
- **画像**: `src/assets/` に置き、`astro:assets` の `<Image />` / `<Picture />` で読み込むと、表示サイズに合わせてリサイズ・圧縮されます。AVIF を使う場合は、対応していないブラウザ向けに `<Picture formats={['avif']} fallbackFormat="webp">` で WebP も出してください。キャプション付きの写真は `Photo.astro` を使うと、この設定がそろいます。URL を固定したいファイルが必要になったら `public/` を作って置きます。
- **スタイル**: 基本的に各コンポーネントの `<style>` (スコープ付き) に書きます。メディアクエリはモバイルファースト (`min-width`) で書いています。
- **セクションの追加**: `<Section id="..." title="...">` で囲むと、見出しのスタイルとページ内リンク (`/#id`) がそろいます。トップページには `#about` / `#features` / `#activities` / `#join` があります。

## メタ情報・アイコン

`<head>` の中身は `src/layouts/Layout.astro` にまとまっています。

| 種類           | 内容                                                                                                                                      |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 基本           | `title` / `description` / `canonical` / `theme-color` / `color-scheme`。エラーページは `noindex`                                          |
| アイコン       | `favicon.ico` (16 / 32 / 48px) と SVG favicon、`apple-touch-icon` (180px)、`manifest.webmanifest` (192px / 512px / maskable 512px)        |
| SNS            | Open Graph (`og:*`) と X の `twitter:card` / `twitter:creator`。X はタイトル・説明・画像を `og:*` から読む                                |
| 構造化データ   | トップページに JSON-LD (`WebSite` と `Organization`)                                                                                      |
| クローラー向け | `/robots.txt` と `/sitemap.xml`。robots.txt はドメインのルートのものしか読まれないので、ブログ (`/blog/sitemap.xml`) もここで案内している |

- 説明文やサイト名は `src/consts.ts` の `SITE` を変えると、`<head>`・manifest・構造化データのすべてに反映されます。
- **ロゴを変えるとき**: `src/assets/logo.svg` を差し替えるだけで、favicon・各種 PNG アイコンはビルド時に作り直されます。SVG は正方形で、文字はパスに変換しておいてください (SVG を画像として表示するときは Web フォントが使えないため)。Inkscape なら「パス → オブジェクトをパスへ」で変換できます。
- 今の `logo.svg` は [ultra-coins-logo](https://github.com/ultra-coins/ultra-coins-logo) の `ultra-coins-square-black-background.svg` の正方形部分を切り出し、「UC」の文字 (Roboto Black) をパスにしたものです。ロゴは [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (作成者: Yuki Osada)、Roboto は Apache License 2.0 で配布されています。
- **SNS カード画像を変えるとき**: `src/assets/og-image.png` を差し替えます。ビルド時に中央を基準に 1200×630 へ切り抜かれるので、大事な要素は中央に寄せてください。

## デプロイ

`main` ブランチに push されると GitHub Actions (`.github/workflows/deploy.yaml`) が以下を行います。

1. `.github/workflows/test.yaml` を呼び出し、`pnpm check` (型チェック・整形チェック)、`pnpm build`、コンテナの起動テストを実行
2. 1 が通ったら、コンテナイメージをビルドして `ghcr.io` に push
3. `release/prod.compose.yaml` を `release` ブランチに push

Pull Request でも同じ `test.yaml` が実行されるので、PR で通ったチェックとデプロイ前のチェックは常に同じです。

デプロイは同時に 1 つしか動かず、続けて push した場合は順番に実行されます。PR に続けて push した場合は、古いほうのチェックが止まります。

コンテナのビルドには BuildKit (Docker 23 以降の標準) が必要です。

## 依存パッケージの更新

更新は自動で行われ、チェックが通ると `main` にマージされて本番に反映されます。

- **[Renovate](https://docs.renovatebot.com/)** (`renovate.json`): npm パッケージ・pnpm・GitHub Actions などを、公開から 7 日待って更新し、土曜にマージします。`package.json` に書いてあるパッケージの脆弱性の修正は、待たずにマージします。間接的な依存は、週に 1 回 `pnpm-lock.yaml` を作り直して更新します。
- **`flake-update`** (`.github/workflows/flake-update.yaml`): 毎週水曜に `flake.lock` を更新します。

例外や、問題のある更新が入ったときの戻し方は [.github/WORKFLOW.md](.github/WORKFLOW.md) にまとめています。

手元で確認する場合は `pnpm audit` (既知の脆弱性) と `pnpm outdated` (新しいバージョン) を使ってください。
