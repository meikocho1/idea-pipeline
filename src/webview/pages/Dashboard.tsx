import { useEffect, useState } from 'react'
import type { IdeaProject, Phase } from '../../shared/models'
import { useVsCodeApi } from '../hooks/useVsCode'
import { useCompleteness } from '../hooks/useCompleteness'
import { PipelineView } from '../components/PipelineView'
import { calculatePcvTotal } from '../../services/gateRules'

interface DashboardProps {
  projectId: string
  onNavigatePhase: (phase: Phase) => void
  onBack: () => void
}

export function Dashboard({ projectId, onNavigatePhase, onBack }: DashboardProps) {
  const { postMessage, onMessage } = useVsCodeApi()
  const [project, setProject] = useState<IdeaProject | null>(null)
  const { phases, overall } = useCompleteness(project)

  useEffect(() => {
    const unsubscribe = onMessage((msg) => {
      if (msg.type === 'projectData' && msg.project.id === projectId) {
        setProject(msg.project)
      }
    })
    postMessage({ type: 'getProject', projectId })
    return unsubscribe
  }, [projectId, postMessage, onMessage])

  if (!project) {
    return <div style={styles.loading}>読み込み中...</div>
  }

  const daysSinceCreation = Math.floor(
    (Date.now() - new Date(project.createdAt).getTime()) / (1000 * 60 * 60 * 24),
  )
  const pcvTotal = calculatePcvTotal(project.validate.pcvScore)
  const killCriteriaOk = project.validate.killCriteria.length

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button type="button" onClick={onBack} style={styles.backButton}>
          ← 一覧
        </button>
        <h1 style={styles.title}>{project.name}</h1>
      </div>

      <PipelineView phases={phases} currentPhase={project.currentPhase} onPhaseClick={onNavigatePhase} />

      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{daysSinceCreation}日目</div>
          <div style={styles.statLabel}>経過日数</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{overall}%</div>
          <div style={styles.statLabel}>全体進捗</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{pcvTotal}/24</div>
          <div style={styles.statLabel}>PCV Score</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{killCriteriaOk}</div>
          <div style={styles.statLabel}>Kill基準</div>
        </div>
      </div>

      <div style={styles.phaseDetails}>
        <h2 style={styles.sectionTitle}>フェーズ詳細</h2>
        {phases.map((phase) => (
          <button
            type="button"
            key={phase.phase}
            onClick={() => onNavigatePhase(phase.phase)}
            style={styles.phaseDetailRow}
          >
            <span style={styles.phaseDetailName}>{phase.phase.toUpperCase()}</span>
            <div style={styles.phaseDetailBar}>
              <div style={{ ...styles.phaseDetailFill, width: `${phase.percentage}%` }} />
            </div>
            <span style={styles.phaseDetailPercent}>{phase.percentage}%</span>
          </button>
        ))}
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '24px',
    maxWidth: '720px',
    margin: '0 auto',
  },
  loading: {
    padding: '40px',
    textAlign: 'center',
    color: 'var(--vscode-descriptionForeground)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '8px',
  },
  backButton: {
    background: 'none',
    border: 'none',
    color: 'var(--vscode-textLink-foreground)',
    cursor: 'pointer',
    fontSize: '14px',
    padding: '4px 8px',
  },
  title: {
    fontSize: '22px',
    fontWeight: 'bold',
    margin: 0,
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '12px',
    margin: '20px 0',
  },
  statCard: {
    padding: '16px',
    border: '1px solid var(--vscode-widget-border, #444)',
    borderRadius: '6px',
    textAlign: 'center',
  },
  statValue: {
    fontSize: '20px',
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: '12px',
    color: 'var(--vscode-descriptionForeground)',
    marginTop: '4px',
  },
  phaseDetails: {
    marginTop: '24px',
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: 'bold',
    marginBottom: '12px',
  },
  phaseDetailRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 12px',
    border: '1px solid var(--vscode-widget-border, #444)',
    borderRadius: '4px',
    marginBottom: '6px',
    cursor: 'pointer',
    background: 'none',
    color: 'var(--vscode-foreground)',
    width: '100%',
    textAlign: 'left',
  },
  phaseDetailName: {
    fontSize: '13px',
    fontWeight: 'bold',
    minWidth: '80px',
  },
  phaseDetailBar: {
    flex: 1,
    height: '6px',
    background: 'var(--vscode-progressBar-background, #333)',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  phaseDetailFill: {
    height: '100%',
    background: 'var(--vscode-progressBar-background, #007acc)',
    borderRadius: '3px',
    transition: 'width 0.3s',
  },
  phaseDetailPercent: {
    fontSize: '13px',
    minWidth: '40px',
    textAlign: 'right',
  },
}
