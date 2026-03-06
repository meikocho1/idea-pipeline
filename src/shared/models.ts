export type Phase = 'validate' | 'plan' | 'build' | 'review' | 'shipped' | 'killed'

export type GateDecision = 'go' | 'kill' | null

export type ReviewDecision = 'ship' | 'iterate' | 'kill' | null

export type TaskStatus = 'todo' | 'doing' | 'done'

export interface PcvScore {
  price: number
  quality: number
  performance: number
  convenience: number
}

export interface MvpFeature {
  name: string
  description: string
  essential: boolean
}

export interface PlanTask {
  id: string
  title: string
  done: boolean
}

export interface BuildTask {
  id: string
  title: string
  status: TaskStatus
  notes: string
}

export interface BuildIssue {
  title: string
  resolved: boolean
}

export interface ValidatePhase {
  problem: string
  targetUser: string
  existingSolutions: string
  uniqueValue: string
  pcvScore: PcvScore
  timeEstimate: string
  killCriteria: string[]
  decision: GateDecision
  decisionReason: string
}

export interface PlanPhase {
  mvpFeatures: MvpFeature[]
  techStack: string[]
  architectureDiagram: string
  userFlowDiagram: string
  tasks: PlanTask[]
  timeline: string
  decision: GateDecision
  decisionReason: string
}

export interface BuildPhase {
  tasks: BuildTask[]
  issues: BuildIssue[]
  decision: GateDecision
}

export interface ReviewPhase {
  whatWorked: string
  whatDidnt: string
  feedback: string
  metrics: string
  decision: ReviewDecision
  lessonsLearned: string
}

export interface IdeaProject {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  currentPhase: Phase
  validate: ValidatePhase
  plan: PlanPhase
  build: BuildPhase
  review: ReviewPhase
}

export interface ProjectIndex {
  projects: ProjectIndexEntry[]
}

export interface ProjectIndexEntry {
  id: string
  name: string
  currentPhase: Phase
  updatedAt: string
}

export function createEmptyProject(id: string, name: string): IdeaProject {
  const now = new Date().toISOString()
  return {
    id,
    name,
    createdAt: now,
    updatedAt: now,
    currentPhase: 'validate',
    validate: {
      problem: '',
      targetUser: '',
      existingSolutions: '',
      uniqueValue: '',
      pcvScore: { price: 0, quality: 0, performance: 0, convenience: 0 },
      timeEstimate: '',
      killCriteria: [],
      decision: null,
      decisionReason: '',
    },
    plan: {
      mvpFeatures: [],
      techStack: [],
      architectureDiagram: '',
      userFlowDiagram: '',
      tasks: [],
      timeline: '',
      decision: null,
      decisionReason: '',
    },
    build: {
      tasks: [],
      issues: [],
      decision: null,
    },
    review: {
      whatWorked: '',
      whatDidnt: '',
      feedback: '',
      metrics: '',
      decision: null,
      lessonsLearned: '',
    },
  }
}
