## Context

現在のTodoアプリはNext.js 15 + Tailwind CSS v4 で構築されており、`app/page.tsx` に全UIコンポーネントが集約されている。`app/globals.css` には `prefers-color-scheme` メディアクエリを使った CSS 変数定義があるが、主なスタイリングはTailwindのユーティリティクラスとインラインスタイル（hardcoded hex色）で行われており、実質的なダークモードサポートはない。

## Goals / Non-Goals

**Goals:**
- ヘッダーにライト/ダークモード切り替えトグルボタンを追加
- Tailwind CSS v4 の `dark:` バリアントを使ってすべてのUIコンポーネントをダークモード対応
- ユーザーの選択を `localStorage` に保存し、リロード後も維持
- システムのカラースキーム設定（`prefers-color-scheme`）を初期値として使用

**Non-Goals:**
- システムの設定変更をリアルタイムに追跡（ユーザーが手動設定した後は追従しない）
- アニメーション付きテーマ遷移（フェードなど）
- カスタムカラーテーマ（ライト/ダーク2択のみ）
- コンポーネントの分割リファクタリング

## Decisions

### 1. Tailwind CSS v4 の `class` ストラテジー使用

**決定**: `dark:` バリアントを有効化するために `html` 要素に `class="dark"` を付与するアプローチを採用。

**理由**: Tailwind CSS v4 では、`@variant dark (.dark &);` をCSSに追加することで `dark:` バリアントをクラスベースで動作させられる。これにより `localStorage` に保存した設定を初期読み込み時に即座に適用でき、ページチカツキ（FOUC）を防げる。

**代替案**: CSS カスタムプロパティのみ（`data-theme` 属性）— Tailwind v4 の `dark:` プレフィックスを活かせないため却下。

### 2. インラインスクリプトによるFOUC防止

**決定**: `app/layout.tsx` の `<head>` 内に小さなインラインスクリプトを挿入し、サーバーHTMLのハイドレーション前にテーマを適用する。

```html
<script dangerouslySetInnerHTML={{ __html: `
  (function() {
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  })();
` }} />
```

**理由**: Next.js App Router ではサーバーコンポーネントとクライアントコンポーネントが分離されており、クライアントサイドの `useEffect` でテーマを設定すると必ずチカツキが発生する。インラインスクリプトはHTMLパース時に即実行されるため確実。

### 3. テーマ状態管理をpage.tsxに局所化

**決定**: 専用のContextやProviderは作らず、`page.tsx` の `useState` + `useEffect` でテーマを管理し、トグルボタンをヘッダー内に配置する。

**理由**: アプリ全体が `page.tsx` 1ファイルに収まっており、Contextを導入するほど複雑でない。Over-engineeringを避ける。

### 4. ダークモードカラーパレット

**ライト**: 現行の indigo/purple グラデーション系 (`#f0f4ff` 背景、白カード)
**ダーク**: ダークグレー系 (`#0f172a` 背景、`#1e293b` カード、グラデーションはそのまま維持)

インラインスタイルで書かれた hardcoded 色は `dark:` クラスでは対応できないため、CSS変数またはTailwindクラスに置き換える。

## Risks / Trade-offs

- **インラインstyle残存**: `page.tsx` には `style={{ background: "linear-gradient(...)" }}` が多数あり、これらは `dark:` クラスで上書きできない → 主要な背景・テキスト色のみTailwindクラスに変換し、グラデーションボタン等は変更しない
- **FOUC リスク**: インラインスクリプトが正しく動作しない環境（JS無効など）では、常にライトモードになる → 許容範囲
- **ProgressRing の SVG 色**: `fill="#e0e7ff"` `fill="#6366f1"` などはSVG属性で指定されており、CSSクラスでは上書き困難 → ダーク時に視認性は低下するが許容する（または動的に色を渡す）
