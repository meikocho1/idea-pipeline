---
description: 対話でPlanフェーズを埋める。MVP機能・技術スタック・タスク分解を構造化。
allowed-tools: Read, Write, Edit, Glob, AskUserQuestion
---

## Input

```text
$ARGUMENTS
```

プロジェクトIDまたは名前。空なら一覧から選択。

## Language

`.idea-pipeline/config.json` の `language` に従って対話・出力の言語を切り替える。

## Pre-check

- `validate.decision` が `"go"` であること確認
- 未完了なら `/idea-validate` → `/idea-gate` を案内して停止

## Instructions

1. プロジェクトJSON読み込み。Validateサマリーを表示
2. 1フィールドずつ対話で埋める

## 質問フロー

| # | Field | 質問 | ガイド |
|---|-------|------|-------|
| 1 | mvpFeatures | MVPに必須の機能は？ | name, description, essential(bool)。必須は3-5個に絞る |
| 2 | techStack | どの技術で作る？ | MVPの速さ重視で提案 |
| 3 | architectureDiagram | システム全体像を整理 | Mermaid記法またはテキスト図 |
| 4 | userFlowDiagram | 主要ユーザーフロー | 1-3個のメインストーリー |
| 5 | tasks | 実装タスクに分解 | id: task_0001〜, title, done: false。1タスク=1-4h |
| 6 | timeline | 全体スケジュール | |

## ステークホルダー・クロスチェック

mvpFeatures確定後、`validate.stakeholders` の全参加者について:
- 各参加者向けの機能がmvpFeaturesに含まれているか確認
- 特に**収益還元・インセンティブに関する機能**が漏れていないか検証
- 漏れがあれば「この参加者向けの機能が不足しています」と警告し、追加を提案

## Style

- 過剰設計を防ぐ。MVPに不要な機能は「v2で」と提案
- タスク粒度が大きすぎたら分割を提案

## Save

各回答ごとにJSON即保存。`updatedAt` 同期。

## Output（完了時）

```
━━━ Plan Summary ━━━
MVP機能: N個 (必須: M個)
技術: [...]
タスク: N件
━━━━━━━━━━━━━━━━
Next: /idea-gate <id>
```
