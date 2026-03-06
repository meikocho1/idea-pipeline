# Idea Pipeline

A VS Code extension that manages ideas from validation to shipping with Go/Kill gates.

アイデアをバリデーションからリリースまで Go/Kill ゲートで管理する VS Code 拡張機能です。

## Features / 機能

### Pipeline Phases / パイプラインフェーズ

| Phase | Description | 説明 |
|-------|-------------|------|
| **Validate** | Define the problem, target user, unique value, and PCV score | 課題・対象ユーザー・独自価値・PCVスコアを定義 |
| **Plan** | MVP features, tech stack, architecture, tasks | MVP機能・技術スタック・アーキテクチャ・タスク定義 |
| **Build** | Track tasks and issues during development | 開発中のタスク・課題を追跡 |
| **Review** | Retrospective: what worked, feedback, metrics | 振り返り: 成果・フィードバック・メトリクス |

### Go/Kill Gates / Go/Kill ゲート

Each phase has a gate evaluation with objective criteria:

各フェーズには客観的な基準によるゲート評価があります:

- **Validate Gate**: PCV score >= 13/24, problem/target user/unique value required
- **Plan Gate**: MVP features, tasks, and architecture diagram required
- **Build Gate**: All tasks must be completed

### PCV Score / PCV スコア

Perceived Created Value scoring across 4 dimensions (each 1-6):

4つの次元（各1〜6点）で知覚創造価値をスコアリング:

- **Price** / 価格
- **Quality** / 品質
- **Performance** / パフォーマンス
- **Convenience** / 利便性

## Claude Code Skills / スキル連携

Claude Code のカスタムスラッシュコマンドで、対話しながらパイプラインを埋めていけます。

| Command | Description | 説明 |
|---------|-------------|------|
| `/idea-new` | Create new project | 新規プロジェクト作成 |
| `/idea-validate` | Fill Validate phase via dialogue | 対話でValidateフェーズを埋める |
| `/idea-plan` | Fill Plan phase via dialogue | 対話でPlanフェーズを埋める |
| `/idea-gate` | Run Go/Kill gate evaluation | Go/Killゲート判定 |
| `/idea-review` | Record retrospective | 振り返りを記録 |
| `/idea-status` | Show all projects status | 全プロジェクト状況表示 |
| `/idea-spec` | Generate spec-kit compatible docs | spec-kit互換の仕様書を生成 |

### Workflow / ワークフロー

```
/idea-new "My App"
    ↓
/idea-validate proj_xxx     ← AI対話で課題・PCV・Kill基準を構造化
    ↓
/idea-gate proj_xxx         ← Go/Kill判定
    ↓
/idea-plan proj_xxx         ← AI対話でMVP・タスク設計
    ↓
/idea-gate proj_xxx         ← Go/Kill判定
    ↓
/idea-spec proj_xxx         ← SPEC.md / PLAN.md / TASKS.md 生成
    ↓
spec-kit: /speckit.specify → /speckit.plan → /speckit.tasks → /speckit.implement
```

### spec-kit Integration / spec-kit連携

Go判定後に `/idea-spec` を実行すると、[spec-kit](https://github.com/github/spec-kit) 互換のMarkdownファイルが生成されます。
そのまま spec-kit の Spec-Driven Development フローに渡して実装を開始できます。

## Getting Started / はじめに

### Prerequisites / 前提条件

- VS Code >= 1.85.0
- Node.js >= 20
- Yarn

### Install & Build / インストール & ビルド

```bash
yarn install
yarn build
```

### Development / 開発

```bash
yarn watch        # Watch mode / ウォッチモード
yarn test         # Run tests / テスト実行
yarn test:watch   # Watch tests / テスト監視
```

### Package / パッケージ化

```bash
yarn package
```

## Tech Stack / 技術スタック

- **Extension**: TypeScript, VS Code Extension API
- **Webview UI**: React 19, Tailwind CSS 4
- **Build**: esbuild
- **Test**: Vitest

## Project Structure / プロジェクト構成

```
src/
  extension.ts              # Extension entry point / 拡張エントリーポイント
  shared/
    models.ts               # Data models / データモデル
    messages.ts             # Webview message types / メッセージ型定義
  services/
    storage.ts              # File-based storage / ファイルベースストレージ
    gateRules.ts            # Gate evaluation logic / ゲート評価ロジック
  providers/
    SidebarProvider.ts      # Tree view provider / ツリービュー
    DashboardProvider.ts    # Webview panel provider / ダッシュボードパネル
  webview/
    App.tsx                 # Webview root / Webviewルート
    pages/                  # Dashboard, ProjectList
    components/             # PipelineView
    hooks/                  # useVsCode, useCompleteness
    contexts/               # VsCodeContext
tests/
  unit/                     # Unit tests / ユニットテスト
```

## License / ライセンス

MIT License - see [LICENSE](LICENSE) for details.

MIT ライセンス - 詳細は [LICENSE](LICENSE) を参照してください。
