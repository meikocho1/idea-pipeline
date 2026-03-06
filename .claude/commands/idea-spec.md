---
description: idea-pipelineのデータからspec-kit互換のMarkdown仕様書を生成する。そのままspec-kitフローに渡せる。
allowed-tools: Read, Write, Bash, Glob
---

## Input

```text
$ARGUMENTS
```

プロジェクトIDまたは名前。

## Pre-check

- Planフェーズまで完了し `plan.decision: "go"` であること
- 未完了なら案内して停止

## Instructions

1. `.idea-pipeline/<id>.json` を読み込む
2. 以下の3ファイルを `.idea-pipeline/specs/<プロジェクト名>/` に生成

### SPEC.md

```markdown
# <name>

## Problem Statement
<validate.problem>

## Target User
<validate.targetUser>

## Existing Solutions
<validate.existingSolutions>

## Unique Value Proposition
<validate.uniqueValue>

## PCV Assessment
| Dimension | Score |
|-----------|-------|
| Price | <pcvScore.price>/6 |
| Quality | <pcvScore.quality>/6 |
| Performance | <pcvScore.performance>/6 |
| Convenience | <pcvScore.convenience>/6 |
| **Total** | **<sum>/24** |

## Kill Criteria
<killCriteria をリスト形式>

## MVP Features
### Must Have
<essential: true をリスト（name: description）>
### Nice to Have
<essential: false をリスト>

## User Flows
<plan.userFlowDiagram>
```

### PLAN.md

```markdown
# Implementation Plan: <name>

## Tech Stack
<techStack をリスト>

## Architecture
<architectureDiagram>

## Timeline
<timeline>
```

### TASKS.md

```markdown
# Tasks: <name>

<tasks を spec-kit形式で出力>
- [ ] T001 <task.title>
- [ ] T002 <task.title>
...
```

## Output

```
━━━ Spec Generated ━━━
📄 .idea-pipeline/specs/<name>/SPEC.md
📄 .idea-pipeline/specs/<name>/PLAN.md
📄 .idea-pipeline/specs/<name>/TASKS.md
━━━━━━━━━━━━━━━━━━━━━

spec-kit連携:
  1. specify init <name> --ai claude
  2. SPEC.mdの内容を /speckit.specify に渡す
  3. PLAN.mdの内容を /speckit.plan に渡す
  4. /speckit.tasks
  5. /speckit.implement
```

## 重要

- 空フィールドは「(未定義)」と出力し、埋めるよう注記
- JSONの生データではなく、読みやすい自然言語文で出力
