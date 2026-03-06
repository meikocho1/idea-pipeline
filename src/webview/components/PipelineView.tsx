import type { Phase } from '../../shared/models'
import type { PhaseCompleteness } from '../../services/gateRules'

interface PipelineViewProps {
  phases: PhaseCompleteness[]
  currentPhase: Phase
  onPhaseClick: (phase: Phase) => void
}

const PHASE_LABELS: Record<string, string> = {
  validate: 'VALIDATE',
  plan: 'PLAN',
  build: 'BUILD',
  review: 'REVIEW',
}

export function PipelineView({ phases, currentPhase, onPhaseClick }: PipelineViewProps) {
  return (
    <div style={styles.container}>
      {phases.map((phase, i) => (
        <div key={phase.phase} style={styles.phaseWrapper}>
          <button
            type="button"
            onClick={() => onPhaseClick(phase.phase)}
            style={{
              ...styles.phaseBox,
              ...(phase.phase === currentPhase ? styles.activePhase : {}),
              ...(phase.percentage === 100 ? styles.completedPhase : {}),
            }}
          >
            <div style={styles.phaseLabel}>{PHASE_LABELS[phase.phase]}</div>
            <div style={styles.percentage}>{phase.percentage}%</div>
            <div style={styles.progressBar}>
              <div
                style={{
                  ...styles.progressFill,
                  width: `${phase.percentage}%`,
                }}
              />
            </div>
          </button>
          {i < phases.length - 1 && <div style={styles.arrow}>▶</div>}
        </div>
      ))}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    padding: '16px 0',
  },
  phaseWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  phaseBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '12px 20px',
    border: '1px solid var(--vscode-widget-border, #444)',
    borderRadius: '6px',
    cursor: 'pointer',
    background: 'var(--vscode-editor-background)',
    color: 'var(--vscode-foreground)',
    minWidth: '100px',
    transition: 'border-color 0.2s',
  },
  activePhase: {
    borderColor: 'var(--vscode-focusBorder, #007acc)',
    borderWidth: '2px',
  },
  completedPhase: {
    borderColor: 'var(--vscode-charts-green, #4caf50)',
  },
  phaseLabel: {
    fontSize: '12px',
    fontWeight: 'bold',
    letterSpacing: '0.5px',
  },
  percentage: {
    fontSize: '18px',
    fontWeight: 'bold',
    margin: '4px 0',
  },
  progressBar: {
    width: '100%',
    height: '4px',
    background: 'var(--vscode-progressBar-background, #333)',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    background: 'var(--vscode-progressBar-background, #007acc)',
    borderRadius: '2px',
    transition: 'width 0.3s',
  },
  arrow: {
    color: 'var(--vscode-descriptionForeground, #888)',
    fontSize: '10px',
  },
}
