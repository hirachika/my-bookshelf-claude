# My BookShelf

読んだ本を記録・振り返るためのローカルWebアプリです。データはブラウザの localStorage に保存され、サーバーは不要です。

## 主な機能

- **本棚** — 表紙・タイトル・著者・ステータス(未読 / 読書中 / 読了 / 挫折)・タグの一覧表示。読了順・評価順の並び替え、キーワード検索、ステータスとタグでの絞り込み
- **登録 / 編集** — ISBN(10桁・13桁、ハイフン可)で [openBD](https://openbd.jp/) から書誌情報を取得して自動入力。手入力も可能
- **感想** — 1冊につき1つの感想を記録
- **メモ** — ページ番号付きのメモを複数記録。「メモ」タブで全書籍のメモを横断一覧
- **統計** — 登録冊数 / 読了 / 月平均冊数 / 挫折 / 平均評価のほか、月別・年別の読了冊数、タグ別冊数をグラフ表示

読んでいない本は統計に含めません(登録冊数と挫折のみに計上)。

## 技術構成

- [Svelte](https://svelte.dev/) 4 + TypeScript
- [Vite](https://vitejs.dev/) 5
- 状態管理: Svelte ストア + localStorage 永続化
- 書誌データ: openBD API(APIキー不要)

## 開発

```bash
npm install
npm run dev
```

http://localhost:5173 が開きます。

## その他のコマンド

```bash
npm run build    # 本番ビルド(dist/ に出力)
npm run preview  # ビルド結果をローカル確認
npm run check    # 型チェック(svelte-check)
```

## データについて

本のデータはブラウザごとの localStorage(キー: `my-bookshelf:books`)に保存されます。ブラウザのデータを消すと記録も消えるためご注意ください。別のブラウザや端末には自動で同期されません。
