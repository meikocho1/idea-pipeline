---
description: 市場調査・競合分析・需要検証を実行し、客観データでGo/Kill判断の材料を揃える。
allowed-tools: Read, Write, Edit, Glob, AskUserQuestion, WebSearch, Agent
---

## Input

```text
$ARGUMENTS
```

プロジェクトIDまたは名前。空なら `.idea-pipeline/index.json` から一覧表示して選択。

## Language

`.idea-pipeline/config.json` の `language` に従って対話・出力の言語を切り替える。

## Pre-check

- `validate.decision` が `"go"` であること確認
- 未完了なら `/idea-validate` → `/idea-gate` を案内して停止

## Instructions

1. プロジェクトJSON読み込み。Validateサマリーを表示
2. 以下の調査を**自動実行**（WebSearch活用）し、結果をユーザーに提示
3. ユーザーが補足・修正したら反映

## 調査フロー

| # | Field | 調査内容 | 方法 |
|---|-------|---------|------|
| 1 | marketSize | TAM/SAM/SOM推定 | WebSearchで市場規模データ収集。数字が見つからなければ推計ロジックを明示 |
| 2 | competitors | 競合3-5社の詳細分析 | 各社のユーザー数・収益・成長率・強み・弱みをWebSearchで調査 |
| 3 | demandSignals | 需要シグナル収集 | 検索トレンド・SNS声量・既存ユーザーの不満をWebSearchで調査 |
| 4 | businessModel | ビジネスモデル検証 | 収益モデル・ユニットエコノミクス・価格戦略を整理。**重要: validate.stakeholdersの全参加者に収益または明確な価値提供があるか検証**。供給側に「なぜ参加するか」の経済的動機が欠けている場合はPivot/修正を推奨 |
| 5 | risks | リスク評価 | 参入障壁・失敗事例・技術リスク・規制リスクを洗い出し |
| 6 | autoRecommendation | AI推奨判定 | 全データを総合してGo/Kill/Pivotの推奨を自動生成 |

### 競合分析テンプレート

各競合について以下を記録:
```json
{
  "name": "サービス名",
  "url": "URL",
  "users": "ユーザー数(推定可)",
  "revenue": "収益(推定可)",
  "strengths": ["強み1", "強み2"],
  "weaknesses": ["弱み1", "弱み2"],
  "differentiator": "Pencraftとの差別化ポイント"
}
```

### ステークホルダーインセンティブ検証

businessModel整理時に必ず以下をチェック:
- `validate.stakeholders` の全参加者について、収益または明確な価値提供が設計されているか
- 特にマーケットプレイス/プラットフォーム型の場合、**供給側（コンテンツ提供者・出品者等）に経済的インセンティブがあるか**が最重要
- インセンティブが欠けている参加者がいる場合、ユーザーに警告し、ビジネスモデルの修正を促す

### autoRecommendation 生成基準

以下を総合的に評価:
- 市場規模が十分か（SOM >= 1000人 or 月商100万円）
- 競合に明確な弱点があるか
- 需要シグナルが存在するか
- ビジネスモデルが成立するか
- **全ステークホルダーに参加動機（収益/価値）があるか**
- 致命的リスクがないか

結果: `"go"` / `"kill"` / `"pivot"` + 理由を生成

## Save

各調査結果ごとにJSON即保存。`updatedAt` 同期。

## Output（完了時）

```
━━━ Research Summary ━━━
市場規模: TAM ¥XX億 / SAM ¥XX億 / SOM ¥XX億
競合: N社分析済み
需要シグナル: [検索/SNS/ユーザー不満]
ビジネスモデル: [収益モデル]
リスク: N件
AI推奨: GO / KILL / PIVOT
━━━━━━━━━━━━━━━━━━━━━
Next: /idea-gate <id>
```
