---
description: 対話でアイデアのValidateフェーズを埋める。課題・ユーザー・PCV・Kill基準を構造化。
allowed-tools: Read, Write, Edit, Glob, AskUserQuestion
---

## Input

```text
$ARGUMENTS
```

プロジェクトIDまたは名前。空なら `.idea-pipeline/index.json` から一覧表示して選択。

## Language

`.idea-pipeline/config.json` の `language` に従って対話・出力の言語を切り替える。

## Instructions

1. `.idea-pipeline/config.json` を読み、言語設定を確認
2. `.idea-pipeline/<id>.json` を読み込む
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
| 5 | stakeholders | このサービスの主要な参加者は誰？各参加者がなぜ参加するか？ | **マーケットプレイス/PF型（参加者3者以上）**: 供給側・需要側・PF運営それぞれの「得るもの（収益/価値）」を具体的に深掘り。動機が曖昧な参加者がいたら警告。**ToC/ToB SaaS型（参加者2者）**: 「提供者=自社、利用者=顧客」を確認し、顧客の支払い動機を簡潔に整理。深掘りは軽めでOK |
| 6 | pcvScore | 各1-6で採点（既存比較） | Price/Quality/Performance/Convenience |
| 7 | timeEstimate | MVP完成まで期間は？ | |
| 8 | killCriteria | 諦める条件は？最低2つ | 計測可能な基準 |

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
Next: /idea-gate <id>  (→ research フェーズへ)
```
