---
description: 対話でアイデアのValidateフェーズを埋める。課題・ユーザー・PCV・Kill基準を構造化。
allowed-tools: Read, Write, Edit, Glob, AskUserQuestion
---

## Input

```text
$ARGUMENTS
```

プロジェクトIDまたは名前。空なら `.idea-pipeline/index.json` から一覧表示して選択。

## Instructions

1. `.idea-pipeline/<id>.json` を読み込む
2. 入力済みフィールドを表示し、未入力を対話で埋める
3. **1フィールドずつ**順番に聞く。曖昧な回答は深掘りする
4. 回答を要約して確認を取ってから保存する

## 質問フロー

| # | Field | 質問 | 深掘り観点 |
|---|-------|------|-----------|
| 1 | problem | 解決したい課題は？具体的なシーンで | 誰が・どんな状況で・何に困る |
| 2 | targetUser | 最も強く感じる人は？ | ペルソナ・市場規模 |
| 3 | existingSolutions | 現在の解決策は？ | 競合・代替手段・我慢 |
| 4 | uniqueValue | 既存と比べた独自の価値は？ | 10倍良いポイント |
| 5 | pcvScore | 各1-6で採点（既存比較） | Price/Quality/Performance/Convenience |
| 6 | timeEstimate | MVP完成まで期間は？ | |
| 7 | killCriteria | 諦める条件は？最低2つ | 計測可能な基準 |

### PCV採点ガイド

- **Price**: 1=高い 〜 6=圧倒的に安い/無料
- **Quality**: 1=低い 〜 6=圧倒的に高品質
- **Performance**: 1=遅い 〜 6=圧倒的に速い
- **Convenience**: 1=使いにくい 〜 6=圧倒的に簡単

## Save

各回答ごとにJSONを即保存。`updatedAt` も更新。`index.json` の `updatedAt` も同期。

## Output（完了時）

```
━━━ Validate Summary ━━━
課題: ...
ユーザー: ...
PCV: XX/24
Kill基準: N件
完了度: XX%
━━━━━━━━━━━━━━━━━━━
Next: /idea-gate <id>
```
