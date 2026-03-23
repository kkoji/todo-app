## 1. Tailwind CSS ダークモード設定

- [x] 1.1 `app/globals.css` に `@variant dark (.dark &);` を追加してクラスベースの `dark:` バリアントを有効化する
- [x] 1.2 `app/globals.css` のCSS変数に `dark:` 対応の背景・文字色変数を整理する

## 2. FOUC防止インラインスクリプト

- [x] 2.1 `app/layout.tsx` の `<html>` 要素に `suppressHydrationWarning` を追加する
- [x] 2.2 `app/layout.tsx` の `<head>` 内にテーマ初期化インラインスクリプトを追加する（localStorage確認 → システム設定フォールバック → `.dark` クラス付与）

## 3. テーマ状態管理とトグルUI

- [x] 3.1 `app/page.tsx` に `isDark` state と `toggleTheme` 関数を追加する（`localStorage` への読み書き + `document.documentElement.classList` の操作）
- [x] 3.2 ヘッダー領域にダーク/ライト切り替えトグルボタンコンポーネントを追加する（月/太陽アイコンまたはテキスト）

## 4. UIコンポーネントのダークモード対応

- [x] 4.1 ページ背景（`bg-[#f0f4ff]`）に `dark:bg-[#0f172a]` を追加する
- [x] 4.2 背景ブロブ（blur blobs）の色に `dark:` バリアントを追加する
- [x] 4.3 統計カード（stats card）に `dark:bg-slate-800` `dark:border-slate-700` を追加する
- [x] 4.4 統計カード内のindigo/purple色ブロックに `dark:bg-indigo-900/40` `dark:bg-purple-900/40` などを追加する
- [x] 4.5 テキスト入力フィールドに `dark:bg-slate-800` `dark:text-slate-100` `dark:border-slate-600` `dark:placeholder:text-slate-500` を追加する
- [x] 4.6 フィルタータブのコンテナに `dark:bg-slate-800/80` `dark:border-slate-700` を追加する
- [x] 4.7 フィルタータブの非アクティブテキスト色を `dark:` バリアントで調整する
- [x] 4.8 Todoリストの各アイテムカードに `dark:bg-slate-800/90` `dark:border-slate-700/80` を追加する
- [x] 4.9 Todo テキスト色（未完了: `text-gray-700` → `dark:text-slate-200`、完了: `text-gray-300` → `dark:text-slate-500`）を追加する
- [x] 4.10 インライン編集input に `dark:bg-slate-700` `dark:border-slate-500` `dark:text-slate-100` を追加する
- [x] 4.11 編集・削除ボタンに `dark:bg-slate-700` `dark:text-indigo-400` などの `dark:` バリアントを追加する
- [x] 4.12 フッターのテキスト色に `dark:text-slate-500` を追加する
- [x] 4.13 空リストメッセージ（empty state）の色に `dark:text-slate-500` を追加する

## 5. 動作確認

- [x] 5.1 ライトモード表示が崩れていないことを確認する
- [x] 5.2 ダークモードで全UIが適切な色で表示されることを確認する
- [x] 5.3 トグルボタンでライト/ダーク切り替えが即座に反映されることを確認する
- [x] 5.4 ページリロード後にテーマが保持されることを確認する
- [x] 5.5 システムのダーク設定時に初回訪問でダークモードになることを確認する（localStorage クリア後）
