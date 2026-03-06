import { describe, it, expect } from 'vitest'
import { createEmptyProject } from '../../src/shared/models'
import {
  calculatePcvTotal,
  getPhaseCompleteness,
  evaluateGate,
} from '../../src/services/gateRules'

function makeProject(overrides?: Partial<ReturnType<typeof createEmptyProject>>) {
  const base = createEmptyProject('proj_test', 'Test Project')
  return { ...base, ...overrides }
}

describe('calculatePcvTotal', () => {
  it('sums all PCV fields', () => {
    expect(calculatePcvTotal({ price: 3, quality: 4, performance: 5, convenience: 6 })).toBe(18)
  })

  it('returns 0 for empty scores', () => {
    expect(calculatePcvTotal({ price: 0, quality: 0, performance: 0, convenience: 0 })).toBe(0)
  })
})

describe('getPhaseCompleteness', () => {
  it('returns 0% for empty validate phase', () => {
    const project = makeProject()
    const result = getPhaseCompleteness(project, 'validate')
    expect(result.percentage).toBe(0)
    expect(result.filledFields).toBe(0)
    expect(result.totalFields).toBe(7)
  })

  it('returns 100% when all validate fields filled', () => {
    const project = makeProject({
      validate: {
        problem: 'test problem',
        targetUser: 'developers',
        existingSolutions: 'none',
        uniqueValue: 'unique',
        pcvScore: { price: 4, quality: 4, performance: 4, convenience: 4 },
        timeEstimate: '2 weeks',
        killCriteria: ['no users after 1 month'],
        decision: null,
        decisionReason: '',
      },
    })
    const result = getPhaseCompleteness(project, 'validate')
    expect(result.percentage).toBe(100)
  })

  it('calculates build completeness based on task status', () => {
    const project = makeProject({
      build: {
        tasks: [
          { id: '1', title: 'Task 1', status: 'done', notes: '' },
          { id: '2', title: 'Task 2', status: 'doing', notes: '' },
          { id: '3', title: 'Task 3', status: 'todo', notes: '' },
        ],
        issues: [],
        decision: null,
      },
    })
    const result = getPhaseCompleteness(project, 'build')
    expect(result.percentage).toBe(33)
    expect(result.filledFields).toBe(1)
    expect(result.totalFields).toBe(3)
  })

  it('returns 0% for build with no tasks', () => {
    const project = makeProject()
    const result = getPhaseCompleteness(project, 'build')
    expect(result.percentage).toBe(0)
  })

  it('returns 0% for shipped/killed phases', () => {
    const project = makeProject()
    const result = getPhaseCompleteness(project, 'shipped')
    expect(result.percentage).toBe(0)
  })
})

describe('evaluateGate', () => {
  describe('validate gate', () => {
    it('blocks GO when PCV < 13', () => {
      const project = makeProject({
        validate: {
          problem: 'p',
          targetUser: 'u',
          existingSolutions: '',
          uniqueValue: 'v',
          pcvScore: { price: 2, quality: 2, performance: 2, convenience: 2 },
          timeEstimate: '',
          killCriteria: [],
          decision: null,
          decisionReason: '',
        },
      })
      const result = evaluateGate(project, 'validate')
      expect(result.canGo).toBe(false)
      expect(result.reasons).toContain('PCV 8/24 (13以上必要)')
    })

    it('recommends KILL when PCV <= 6', () => {
      const project = makeProject({
        validate: {
          problem: 'p',
          targetUser: 'u',
          existingSolutions: '',
          uniqueValue: 'v',
          pcvScore: { price: 1, quality: 1, performance: 1, convenience: 1 },
          timeEstimate: '',
          killCriteria: [],
          decision: null,
          decisionReason: '',
        },
      })
      const result = evaluateGate(project, 'validate')
      expect(result.shouldKill).toBe(true)
    })

    it('allows GO when all conditions met', () => {
      const project = makeProject({
        validate: {
          problem: 'real problem',
          targetUser: 'developers',
          existingSolutions: 'none good',
          uniqueValue: 'our edge',
          pcvScore: { price: 4, quality: 4, performance: 3, convenience: 3 },
          timeEstimate: '2 weeks',
          killCriteria: ['no traction'],
          decision: null,
          decisionReason: '',
        },
      })
      const result = evaluateGate(project, 'validate')
      expect(result.canGo).toBe(true)
      expect(result.shouldKill).toBe(false)
    })
  })

  describe('plan gate', () => {
    it('blocks GO without MVP features', () => {
      const project = makeProject()
      const result = evaluateGate(project, 'plan')
      expect(result.canGo).toBe(false)
      expect(result.reasons).toContain('MVP機能が未定義')
    })

    it('allows GO when plan is complete', () => {
      const project = makeProject({
        plan: {
          mvpFeatures: [{ name: 'Feature 1', description: 'desc', essential: true }],
          techStack: ['TypeScript'],
          architectureDiagram: 'graph TD; A-->B',
          userFlowDiagram: '',
          tasks: [{ id: '1', title: 'Build it', done: false }],
          timeline: '2 weeks',
          decision: null,
          decisionReason: '',
        },
      })
      const result = evaluateGate(project, 'plan')
      expect(result.canGo).toBe(true)
    })
  })

  describe('build gate', () => {
    it('blocks GO when tasks remain', () => {
      const project = makeProject({
        build: {
          tasks: [
            { id: '1', title: 'Task 1', status: 'done', notes: '' },
            { id: '2', title: 'Task 2', status: 'doing', notes: '' },
          ],
          issues: [],
          decision: null,
        },
      })
      const result = evaluateGate(project, 'build')
      expect(result.canGo).toBe(false)
    })

    it('allows GO when all tasks done', () => {
      const project = makeProject({
        build: {
          tasks: [
            { id: '1', title: 'Task 1', status: 'done', notes: '' },
            { id: '2', title: 'Task 2', status: 'done', notes: '' },
          ],
          issues: [],
          decision: null,
        },
      })
      const result = evaluateGate(project, 'build')
      expect(result.canGo).toBe(true)
    })
  })
})
