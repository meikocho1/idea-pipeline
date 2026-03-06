import type { IdeaProject, Phase } from '../shared/models'

export interface PhaseCompleteness {
  phase: Phase
  percentage: number
  filledFields: number
  totalFields: number
  details: { field: string; filled: boolean }[]
}

export interface GateEvaluation {
  canGo: boolean
  shouldKill: boolean
  reasons: string[]
}

export function calculatePcvTotal(pcv: { price: number; quality: number; performance: number; convenience: number }): number {
  return pcv.price + pcv.quality + pcv.performance + pcv.convenience
}

export function getPhaseCompleteness(project: IdeaProject, phase: Phase): PhaseCompleteness {
  switch (phase) {
    case 'validate':
      return getValidateCompleteness(project)
    case 'plan':
      return getPlanCompleteness(project)
    case 'build':
      return getBuildCompleteness(project)
    case 'review':
      return getReviewCompleteness(project)
    default:
      return { phase, percentage: 0, filledFields: 0, totalFields: 0, details: [] }
  }
}

function getValidateCompleteness(project: IdeaProject): PhaseCompleteness {
  const v = project.validate
  const details = [
    { field: 'problem', filled: v.problem.length > 0 },
    { field: 'targetUser', filled: v.targetUser.length > 0 },
    { field: 'existingSolutions', filled: v.existingSolutions.length > 0 },
    { field: 'uniqueValue', filled: v.uniqueValue.length > 0 },
    { field: 'pcvScore', filled: calculatePcvTotal(v.pcvScore) > 0 },
    { field: 'timeEstimate', filled: v.timeEstimate.length > 0 },
    { field: 'killCriteria', filled: v.killCriteria.length > 0 },
  ]
  const filledFields = details.filter((d) => d.filled).length
  return {
    phase: 'validate',
    percentage: Math.round((filledFields / details.length) * 100),
    filledFields,
    totalFields: details.length,
    details,
  }
}

function getPlanCompleteness(project: IdeaProject): PhaseCompleteness {
  const p = project.plan
  const details = [
    { field: 'mvpFeatures', filled: p.mvpFeatures.length > 0 },
    { field: 'techStack', filled: p.techStack.length > 0 },
    { field: 'architectureDiagram', filled: p.architectureDiagram.length > 0 },
    { field: 'userFlowDiagram', filled: p.userFlowDiagram.length > 0 },
    { field: 'tasks', filled: p.tasks.length > 0 },
    { field: 'timeline', filled: p.timeline.length > 0 },
  ]
  const filledFields = details.filter((d) => d.filled).length
  return {
    phase: 'plan',
    percentage: Math.round((filledFields / details.length) * 100),
    filledFields,
    totalFields: details.length,
    details,
  }
}

function getBuildCompleteness(project: IdeaProject): PhaseCompleteness {
  const b = project.build
  const totalTasks = b.tasks.length
  if (totalTasks === 0) {
    return { phase: 'build', percentage: 0, filledFields: 0, totalFields: 1, details: [{ field: 'tasks', filled: false }] }
  }
  const doneTasks = b.tasks.filter((t) => t.status === 'done').length
  return {
    phase: 'build',
    percentage: Math.round((doneTasks / totalTasks) * 100),
    filledFields: doneTasks,
    totalFields: totalTasks,
    details: b.tasks.map((t) => ({ field: t.title, filled: t.status === 'done' })),
  }
}

function getReviewCompleteness(project: IdeaProject): PhaseCompleteness {
  const r = project.review
  const details = [
    { field: 'whatWorked', filled: r.whatWorked.length > 0 },
    { field: 'whatDidnt', filled: r.whatDidnt.length > 0 },
    { field: 'feedback', filled: r.feedback.length > 0 },
    { field: 'metrics', filled: r.metrics.length > 0 },
    { field: 'lessonsLearned', filled: r.lessonsLearned.length > 0 },
  ]
  const filledFields = details.filter((d) => d.filled).length
  return {
    phase: 'review',
    percentage: Math.round((filledFields / details.length) * 100),
    filledFields,
    totalFields: details.length,
    details,
  }
}

export function evaluateGate(project: IdeaProject, phase: Phase): GateEvaluation {
  switch (phase) {
    case 'validate':
      return evaluateValidateGate(project)
    case 'plan':
      return evaluatePlanGate(project)
    case 'build':
      return evaluateBuildGate(project)
    default:
      return { canGo: false, shouldKill: false, reasons: [] }
  }
}

function evaluateValidateGate(project: IdeaProject): GateEvaluation {
  const v = project.validate
  const pcvTotal = calculatePcvTotal(v.pcvScore)
  const reasons: string[] = []
  let canGo = true

  if (pcvTotal < 13) {
    canGo = false
    reasons.push(`PCV ${pcvTotal}/24 (13以上必要)`)
  }
  if (!v.problem) {
    canGo = false
    reasons.push('課題が未入力')
  }
  if (!v.targetUser) {
    canGo = false
    reasons.push('対象ユーザーが未入力')
  }
  if (!v.uniqueValue) {
    canGo = false
    reasons.push('独自価値が未入力')
  }

  const shouldKill = pcvTotal > 0 && pcvTotal <= 6

  return { canGo, shouldKill, reasons }
}

function evaluatePlanGate(project: IdeaProject): GateEvaluation {
  const p = project.plan
  const reasons: string[] = []
  let canGo = true

  if (p.mvpFeatures.length === 0) {
    canGo = false
    reasons.push('MVP機能が未定義')
  }
  if (p.tasks.length === 0) {
    canGo = false
    reasons.push('タスクが未定義')
  }
  if (!p.architectureDiagram) {
    canGo = false
    reasons.push('アーキテクチャ図が未作成')
  }

  return { canGo, shouldKill: false, reasons }
}

function evaluateBuildGate(project: IdeaProject): GateEvaluation {
  const b = project.build
  const reasons: string[] = []

  if (b.tasks.length === 0) {
    return { canGo: false, shouldKill: false, reasons: ['タスクが未定義'] }
  }

  const allDone = b.tasks.every((t) => t.status === 'done')
  if (!allDone) {
    const remaining = b.tasks.filter((t) => t.status !== 'done').length
    reasons.push(`未完了タスク: ${remaining}件`)
  }

  return { canGo: allDone, shouldKill: false, reasons }
}
