---
description: 現フェーズのGo/Kill判定を客観基準で実行し、フェーズを遷移する。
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
2. プロジェクトJSON読み込み。`currentPhase` を確認
2. フェーズ別基準でチェック
3. 結果表示し、ユーザーに最終判断を求める
4. 判定結果を `decision`, `decisionReason` に保存

## Gate Criteria

### validate → research

| Check | Criteria | Icon |
|-------|----------|------|
| PCV合計 | >= 13/24 | ✅/❌ |
| PCV合計 | <= 6 → Kill推奨 | 💀 |
| problem | 入力済み | ✅/❌ |
| targetUser | 入力済み | ✅/❌ |
| uniqueValue | 入力済み | ✅/❌ |
| stakeholders | >= 2名の参加者が定義され、各参加者にincentiveが明記されている。マーケットプレイス/PF型は特に供給側の経済的動機を重点チェック | ✅/❌ |
| killCriteria | >= 1件 | ✅/❌ |

### research → plan

| Check | Criteria | Icon |
|-------|----------|------|
| marketSize | TAM/SAM/SOM いずれか入力済み | ✅/❌ |
| competitors | >= 2社分析済み | ✅/❌ |
| demandSignals | 1項目以上入力済み | ✅/❌ |
| businessModel | revenueModel 入力済み | ✅/❌ |
| stakeholderIncentives | businessModelが全stakeholder(validate.stakeholders)の収益/価値をカバーしている | ✅/❌ |
| risks | >= 1件 | ✅/❌ |
| autoRecommendation | "kill" → Kill推奨 | 💀 |

### plan → build

| Check | Criteria |
|-------|----------|
| mvpFeatures | >= 1件 |
| tasks | >= 1件 |
| architectureDiagram | 入力済み |

### build → review

| Check | Criteria |
|-------|----------|
| tasks | 全件 done |

## Decision Flow

- **全基準クリア** → 「Goしますか？」 → Yes: `decision: "go"`, `currentPhase` を次へ
- **Kill推奨** → 「Killしますか？」 → Yes: `decision: "kill"`, `currentPhase: "killed"`
- **未達項目あり** → BLOCKED表示、該当 `/idea-*` を案内

## Output

```
━━━ GATE: validate → plan ━━━
✅ PCV: 16/24 (>= 13)
✅ 課題: 入力済み
❌ Kill基準: 未設定
━━━━━━━━━━━━━━━━━━━━━━━
判定: GO / KILL / BLOCKED
━━━━━━━━━━━━━━━━━━━━━━━
```

## Phase Transition

```
validate → research → plan → build → review → shipped
   ↓          ↓        ↓       ↓       ↓
 killed     killed   killed  killed  killed
```
