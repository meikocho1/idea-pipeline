---
description: 新規アイデアプロジェクトを作成し、パイプラインに登録する。
allowed-tools: Read, Write, Bash, Glob
---

## Input

```text
$ARGUMENTS
```

プロジェクト名が空なら聞く。

## Language

1. `.idea-pipeline/config.json` を読む
2. `language` フィールドの値に従って対話・出力の言語を切り替える
3. config未作成なら初回のみ言語を聞き、config.jsonを生成する

## Instructions

1. `.idea-pipeline/` ディレクトリを確認。なければ作成
2. `.idea-pipeline/config.json` を読む（なければ言語選択を聞いて作成）
3. `.idea-pipeline/index.json` を読む（なければ `{"projects":[]}` で初期化）
3. ID生成: `proj_` + 8桁ランダム英数字(a-z0-9)
4. 以下のJSONで `.idea-pipeline/<id>.json` を作成:

```json
{
  "id": "<id>",
  "name": "<名前>",
  "createdAt": "<ISO8601>",
  "updatedAt": "<ISO8601>",
  "currentPhase": "validate",
  "validate": {
    "problem": "", "targetUser": "", "existingSolutions": "", "uniqueValue": "",
    "stakeholders": [],
    "pcvScore": { "price": 0, "quality": 0, "performance": 0, "convenience": 0 },
    "timeEstimate": "", "killCriteria": [], "decision": null, "decisionReason": ""
  },
  "research": {
    "marketSize": { "tam": "", "sam": "", "som": "" },
    "competitors": [],
    "demandSignals": { "searchTrends": "", "snsVoice": "", "userPainPoints": [] },
    "businessModel": { "revenueModel": "", "unitEconomics": "", "pricingStrategy": "" },
    "risks": [],
    "autoRecommendation": null,
    "decision": null, "decisionReason": ""
  },
  "plan": {
    "mvpFeatures": [], "techStack": [], "architectureDiagram": "",
    "userFlowDiagram": "", "tasks": [], "timeline": "",
    "decision": null, "decisionReason": ""
  },
  "build": { "tasks": [], "issues": [], "decision": null, "speckit": null },
  "review": {
    "whatWorked": "", "whatDidnt": "", "feedback": "", "metrics": "",
    "decision": null, "lessonsLearned": ""
  }
}
```

5. `index.json` にエントリ追加（id, name, currentPhase, updatedAt）
6. 完了報告し、次のステップ `/idea-validate <id>` を案内

## Output Format

```
✅ Created: <名前> (<id>)
📁 .idea-pipeline/<id>.json

Next: /idea-validate <id>
```
