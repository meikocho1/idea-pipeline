# Idea Pipeline

A VS Code extension that manages ideas from validation to shipping with Go/Kill gates.

アイデアをバリデーションからリリースまで Go/Kill ゲートで管理する VS Code 拡張機能です。

## Features / 機能

### Pipeline Phases / パイプラインフェーズ

| Phase | Description | 説明 |
|-------|-------------|------|
| **Validate** | Define problem, target user, unique value, stakeholders, PCV score | 課題・ユーザー・独自価値・ステークホルダー・PCVスコアを定義 |
| **Research** | Market size, competitors, demand signals, business model, risks | 市場規模・競合分析・需要シグナル・ビジネスモデル・リスク評価 |
| **Plan** | MVP features, tech stack, architecture, tasks | MVP機能・技術スタック・アーキテクチャ・タスク定義 |
| **Build** | Generate spec-kit project, then implement via spec-kit workflow | spec-kitプロジェクト生成→spec-kitフローで実装 |
| **Review** | Retrospective: what worked, feedback, metrics | 振り返り: 成果・フィードバック・メトリクス |

### Go/Kill Gates / Go/Kill ゲート

Each phase has a gate evaluation with objective criteria:

各フェーズには客観的な基準によるゲート評価があります:

- **Validate → Research**: PCV >= 13/24, problem/targetUser/uniqueValue/stakeholders/killCriteria required
- **Research → Plan**: Market size, competitors >= 2, demand signals, revenue model, risks required
- **Plan → Build**: MVP features, tasks, architecture diagram required
- **Build → Review**: All tasks completed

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
| `/idea-validate` | Fill Validate phase (problem, user, stakeholders, PCV, kill criteria) | 対話でValidateフェーズを埋める |
| `/idea-gate` | Run Go/Kill gate evaluation | Go/Killゲート判定 |
| `/idea-research` | Market research, competitor analysis, business model validation | 市場調査・競合分析・ビジネスモデル検証 |
| `/idea-plan` | Fill Plan phase (MVP features, tech stack, tasks) | 対話でPlanフェーズを埋める |
| `/idea-spec` | Generate spec-kit project with constitution, spec, plan | spec-kit独立リポジトリを生成 |
| `/idea-review` | Record retrospective | 振り返りを記録 |
| `/idea-status` | Show all projects status (with spec-kit project path) | 全プロジェクト状況表示 |

### Workflow / ワークフロー

```
/idea-new "My App"
    ↓
/idea-validate proj_xxx     ← 課題・ユーザー・ステークホルダー・PCV・Kill基準
    ↓
/idea-gate proj_xxx         ← validate → research
    ↓
/idea-research proj_xxx     ← 市場調査・競合分析・ビジネスモデル検証（WebSearch自動実行）
    ↓
/idea-gate proj_xxx         ← research → plan
    ↓
/idea-plan proj_xxx         ← MVP機能・技術スタック・タスク設計
    ↓
/idea-gate proj_xxx         ← plan → build
    ↓
/idea-spec proj_xxx         ← spec-kit独立リポジトリを生成（~/Documents/<name>/）
    ↓
cd ~/Documents/<name>/      ← spec-kitプロジェクトに移動
/speckit.tasks              ← タスク生成
/speckit.implement          ← 実装開始
```

### spec-kit Integration / spec-kit連携

Plan → Build ゲート通過後に `/idea-spec` を実行すると:

1. **独立リポジトリ**として spec-kit プロジェクトを自動作成（`~/Documents/<name>/`）
2. idea-pipeline のデータから **constitution.md**（プロジェクト原則）を自動生成
3. **spec.md**（User Stories / Requirements / Success Criteria）をspec-kit形式で生成
4. **plan.md**（Technical Context / Project Structure）をspec-kit形式で生成
5. プロジェクトJSONの `build.speckit.projectDir` に絶対パスを記録し追跡可能に

その後は spec-kit プロジェクトに移動して `/speckit.tasks` → `/speckit.implement` で実装を進めます。

> **前提条件**: [spec-kit](https://github.com/nicholasgriffintn/spec-kit) の `specify` CLI が必要です。
> `pip install specify-cli` または `pipx install specify-cli` でインストール。

### Stakeholder Incentive Validation / ステークホルダーインセンティブ検証

マーケットプレイス/プラットフォーム型のアイデアでは、全参加者（供給側・需要側・PF運営）に経済的動機があるかをパイプライン全体でチェックします:

- **Validate**: ステークホルダーと各参加者のインセンティブを定義
- **Gate (validate→research)**: 全参加者にincentiveが明記されているか検証
- **Research**: ビジネスモデルが全ステークホルダーの収益/価値をカバーしているか検証
- **Plan**: MVP機能が全参加者向けの機能を含んでいるかクロスチェック

## Getting Started / はじめに

### Prerequisites / 前提条件

- VS Code >= 1.85.0
- Node.js >= 20
- Yarn
- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) (for slash commands)
- [spec-kit](https://github.com/nicholasgriffintn/spec-kit) (optional, for `/idea-spec` integration)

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
