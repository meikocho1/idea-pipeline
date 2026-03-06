import { useMemo } from 'react'
import type { IdeaProject, Phase } from '../../shared/models'
import { getPhaseCompleteness, type PhaseCompleteness } from '../../services/gateRules'

const PHASES: Phase[] = ['validate', 'plan', 'build', 'review']

export function useCompleteness(project: IdeaProject | null) {
  return useMemo(() => {
    if (!project) {
      return { phases: [] as PhaseCompleteness[], overall: 0 }
    }

    const phases = PHASES.map((phase) => getPhaseCompleteness(project, phase))
    const overall = Math.round(phases.reduce((sum, p) => sum + p.percentage, 0) / phases.length)

    return { phases, overall }
  }, [project])
}
