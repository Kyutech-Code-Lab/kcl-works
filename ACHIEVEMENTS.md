# 活動実績

`/achievements` は KCL メンバーが参加した外部大会・プログラムを、活動日が新しい順に 12 件ずつ表示します。賞がない活動も掲載できます。1 件は大会の開催回ごとの出場・応募単位です。賞や認定が後から増えた場合は同じコンテンツを更新してください。既存の Events・Works のデータは変更しません。

## microCMS

リスト API `achievements` を用意し、公開ページに使う既存の GET 用 API キーで公開済みコンテンツを取得できることを確認します。下書き全取得の権限を公開用キーに付けないでください。

| フィールドID | 型 | 説明 |
| --- | --- | --- |
| `displayName` | テキスト（必須） | 作品・チーム名 |
| `date` | 日時（必須） | 活動日。日付だけの場合は日本時間の 0 時 |
| `category` | テキスト（必須） | コンテスト／ハッカソン／育成プロジェクト |
| `event` | テキスト（必須） | 大会・プログラム名 |
| `result` | テキスト | 結果の原文。なしの場合は空欄 |
| `description` | テキストエリア | 活動概要 |
| `sourceUrl` | テキスト | 確認できた出典の HTTPS URL |
| `thumbnail` | 画像 | 掲載許可済みの画像 |
| `thumbnailAlt` | テキスト | 写真を表示するときは必須 |
| `relatedWorks` | 複数コンテンツ参照 | `works` の公開済みコンテンツを任意で参照 |
| `results` | 繰り返し（任意） | `achievementResult`（`kind`: 賞／順位／認定、`name`: 正式表記）を必要に応じて追加。未設定の間は `result` を表示 |

## 最初の登録

受領した JSON はリポジトリに置かず、次のコマンドで CSV に変換します。フィールド ID を含め、管理画面で取得できるサンプル CSV と照合してください。

```sh
node scripts/achievements-to-csv.mjs /path/to/achievements.json > /path/to/achievements-drafts.csv
```

CSV インポートは必ず「下書き中」で実行し、件数を照合します。再インポートで既存 ID を更新せず、公開前に KCL との関連、結果の根拠、掲載許可を確認してください。結果の原文に順位や認定が混ざっていても機械的には分割しません。写真や作品の参照は確認できたものだけ追加します。

[CSV インポート手順](https://document.microcms.io/manual/csv-import)

## ローカルで下書き一覧を確認

1. microCMS の API キー設定で `achievements` だけの「GET」と「下書きコンテンツの全取得」を許可した、プレビュー専用キーを用意します。既存の公開用キーには権限を追加しません。[API キーの権限設定](https://document.microcms.io/content-api/x-microcms-api-key)
2. リポジトリ直下の Git 管理外ファイル `.env.development.local` に `MICROCMS_ACHIEVEMENTS_DRAFT_API_KEY=...` を設定します。既存の `.env` や本番環境には追加しません。キーを共有・コミットしないでください。
3. `npm run dev -- --webpack --hostname 127.0.0.1 --port 3217` で開発サーバーを起動または再起動し、同じ端末から `http://127.0.0.1:3217/achievements` を開きます。既に同じポートで開発サーバーを起動している場合は、そのサーバーを再起動します。

「ローカルプレビュー（下書きを含む）」が表示されます。通常の公開データと同じ並び・ページ送りです。キー未設定時と本番実行時は公開済みのデータのみ取得します。プレビュー用キーを設定した開発サーバーは、ポート転送や公開トンネルで共有しないでください。
