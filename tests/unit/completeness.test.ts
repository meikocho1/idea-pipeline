import { describe, it, expect } from 'vitest'
import { createEmptyProject } from '../../src/shared/models'
import { getPhaseCompleteness } from '../../src/services/gateRules'

describe('completeness calculation', () => {
  it('plan completeness reflects filled fields', () => {
    const project = createEmptyProject('proj_test', 'Test')
    project.plan.mvpFeatures = [{ name: 'F1', description: 'd', essential: true }]
    project.plan.techStack = ['TS']
    project.plan.architectureDiagram = 'graph TD; A-->B'

    const result = getPhaseCompleteness(project, 'plan')
    expect(result.percentage).toBe(50) // 3 of 6 fields
    expect(result.filledFields).toBe(3)
  })

  it('review completeness counts text fields', () => {
    const project = createEmptyProject('proj_test', 'Test')
    project.review.whatWorked = 'Everything'
    project.review.whatDidnt = 'Nothing'

    const result = getPhaseCompleteness(project, 'review')
    expect(result.percentage).toBe(40) // 2 of 5 fields
    expect(result.filledFields).toBe(2)
  })

  it('validates partial validate completeness', () => {
    const project = createEmptyProject('proj_test', 'Test')
    project.validate.problem = 'A problem'
    project.validate.targetUser = 'Users'

    const result = getPhaseCompleteness(project, 'validate')
    expect(result.percentage).toBe(29) // 2 of 7 fields
    expect(result.filledFields).toBe(2)
  })
})
