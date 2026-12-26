# 依存の更新とデプロイ

依存の更新は自動でマージされます。`main` に PR がマージされると、承認なしで <https://ultra.coins.tsukuba.ac.jp/> 用のコンテナが作られます (`flake.lock` の更新だけは本番に影響しないので、作られません)。

## 流れ

1. [Renovate](../renovate.json) が更新の PR を作る。
2. PR で [`test`](workflows/test.yaml) の `check` と CodeQL が動く。`check` は、型チェック、整形チェック、ビルドと、起動テスト ([`smoke-test.ts`](../scripts/smoke-test.ts)) を行う。起動テストは、本番と同じ nginx のコンテナを動かし、各 URL の応答と、ブラウザでページが表示されることを確認する。
3. すべて通れば、Renovate がマージする。メジャー更新も含む。
4. [`deploy`](workflows/deploy.yaml) がもう一度 `check` を動かし、通ったらコンテナを `ghcr.io` に、`release/` を `release` ブランチに push する。

## 更新の時期

| 更新                                                                     | 待つ期間    | マージ   |
| ------------------------------------------------------------------------ | ----------- | -------- |
| npm パッケージ、pnpm、corepack、GitHub Actions、コンテナのベースイメージ | 公開から7日 | 土曜     |
| `pnpm-lock.yaml` の作り直し (間接的な依存。週1回)                        | 公開から7日 | 土曜     |
| `flake.lock` の更新 (週1回、水曜 12:00)                                  | なし        | 水曜     |
| 脆弱性の修正 (`package.json` に書いてあるもの)                           | なし        | いつでも |

例外:

- **TypeScript** は 6 系に留める。`astro check` が 7 に対応していないため。
- **Node.js** は 24 系に留める。上げるときは、`Dockerfile`・`flake.nix`・`@types/node` と、`renovate.json` の `allowedVersions` をまとめて手動で変える。
- **GitHub Actions** で、同じバージョンのままコミットだけが変わったときは、手動でマージする。タグの付け替えは改ざんの可能性があるため。

チェックが落ちた PR は開いたまま残るので、手動で対応します。保留中の更新は、Renovate が作る issue「Dependency Dashboard」で確認できます。

## `flake.lock`

Renovate とは別に、[`flake-update`](workflows/flake-update.yaml) が毎週水曜 12:00 に更新します。

1. `nix flake update` の結果を `flake-update` ブランチに push する。変更がなければ終わり。
2. 更新後の環境で、`check` をすべて動かす。
3. 通ったときだけ PR を作り、CodeQL も通ればマージする。

途中で失敗すると `main` は変わらず、翌週また最新の状態で試します。

- `flake.lock` で決まるのは、CI と開発環境の Node.js・corepack・agent-browser のバージョンです。本番のコンテナには入りません。
- PR の画面に `test` の失敗が残ることがあります。Actions が作った PR では `test` が始まらないためで、実際のチェックは手順 2 で済んでいます。
- `check` のジョブ名を変えるときは、`flake-update.yaml` と `main` の ruleset も直してください。
- レポジトリに 60 日間動きがないと、GitHub が定期実行を止めます。Actions の画面から再開できます。

## 公開から 3 日未満のパッケージ

[`pnpm-workspace.yaml`](../pnpm-workspace.yaml) の `minimumReleaseAge` により、pnpm は公開から 3 日たっていないバージョンを、間接的な依存も含めて拒否します。手元で `pnpm add` するときも同じです。

脆弱性の修正では、Renovate が `minimumReleaseAgeExclude` にそのバージョンを足して通します。修正版が、同じく公開直後の別のパッケージに依存しているとチェックが落ちるので、内容を確かめて手動で足すか、3 日待ってください。

## チェックで見つからないもの

- 見た目の崩れや、操作の不具合
- 待つ期間のうちに報告されなかった悪意のあるコード (脆弱性の修正と `flake.lock` は待たずに入る)

## 問題のある更新が公開されたとき

該当の PR を revert する PR を作り、`main` にマージします。`deploy` が前の内容でコンテナを作り直します。

## GitHub の設定

- **ruleset「main branch protection」**: PR を必須にし、`check` と CodeQL が通るまでマージできないようにする。force push と `main` の削除は禁止。
- **Allow GitHub Actions to create and approve pull requests**: `flake-update` が PR を作るために必要。
- **Dependabot alerts**: Renovate が脆弱性の修正を見つけるために使う。
