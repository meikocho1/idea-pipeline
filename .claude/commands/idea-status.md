---
description: 全プロジェクトの進捗一覧、または指定プロジェクトの詳細を表示する。
allowed-tools: Read, Glob
---

## Input

```text
$ARGUMENTS
```

空なら全一覧。IDまたは名前指定で詳細表示。

## Language

`.idea-pipeline/config.json` の `language` に従って対話・出力の言語を切り替える。

## Instructions

### 一覧モード（引数なし）

`.idea-pipeline/index.json` と各JSONを読み、以下を表示:

```
━━━ Idea Pipeline ━━━

1. <名前>
   Phase: plan | PCV: 16/24 | Progress: 45%
   Updated: 2026-03-05

2. <名前>
   Phase: validate | PCV: 0/24 | Progress: 14%
   Updated: 2026-03-06

💀 <名前>
   Phase: killed | PCV: 5/24
━━━━━━━━━━━━━━━━━━━
```

### 詳細モード（引数あり）

全フェーズの入力状況・ゲート判定結果を表示。

### Progress計算

- validate: 7フィールド中の入力済み数 / 7
- plan: 6フィールド中の入力済み数 / 6
- build: done済タスク / 全タスク
- review: 5フィールド中の入力済み数 / 5
- 全体: 4フェーズの平均

### spec-kit 連携情報

`build.speckit` が設定されている場合、詳細モードで表示:

```
spec-kit: /Users/meiko/Documents/Pencraft
  branch: 001-pencraft-mvp
  specs:  specs/001-pencraft-mvp/
```

### Next Action

現フェーズに応じて案内:
- validate → `/idea-validate <id>`
- research → `/idea-research <id>`
- plan → `/idea-plan <id>`
- build (speckit未設定) → `/idea-spec <id>` でspec-kit連携を開始
- build (speckit設定済) → `cd <projectDir>` して `/speckit.tasks` → `/speckit.implement`
- review → `/idea-review <id>`
