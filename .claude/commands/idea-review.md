---
description: ビルド完了後の振り返りを対話で記録し、Ship/Iterate/Kill判定を行う。
allowed-tools: Read, Write, Edit, Glob, AskUserQuestion
---

## Input

```text
$ARGUMENTS
```

プロジェクトIDまたは名前。

## Language

`.idea-pipeline/config.json` の `language` に従って対話・出力の言語を切り替える。

## Instructions

1. `.idea-pipeline/config.json` を読み、言語設定を確認
2. プロジェクトJSON読み込み。全フェーズのサマリー表示
2. 1フィールドずつ対話で埋める

## 質問フロー

| # | Field | 質問 |
|---|-------|------|
| 1 | whatWorked | うまくいったことは？ |
| 2 | whatDidnt | 想定と違ったこと・苦労は？ |
| 3 | feedback | ユーザーや周囲からのフィードバックは？ |
| 4 | metrics | 計測できた数値は？ |
| 5 | lessonsLearned | 次に活かせる学びは？ |

## Decision

対話を踏まえ判断を促す:

- **Ship**: 出荷・公開 → `currentPhase: "shipped"`, `decision: "ship"`
- **Iterate**: ピボット・改善 → `currentPhase: "validate"`, `decision: "iterate"`
- **Kill**: 終了 → `currentPhase: "killed"`, `decision: "kill"`

## Save

JSON更新、`updatedAt` 同期。

## Output

```
━━━ Review Complete ━━━
判定: SHIP / ITERATE / KILL
学び: ...
━━━━━━━━━━━━━━━━━━━━
Next: /idea-spec <id>  (Shipの場合)
```
