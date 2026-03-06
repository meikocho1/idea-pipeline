import { useState, useEffect } from 'react'
import type { IdeaProject } from '../../shared/models'
import { useVsCodeApi } from '../hooks/useVsCode'

interface ProjectListProps {
  onOpenProject: (projectId: string) => void
}

export function ProjectList({ onOpenProject }: ProjectListProps) {
  const { postMessage, onMessage } = useVsCodeApi()
  const [projects, setProjects] = useState<IdeaProject[]>([])
  const [newName, setNewName] = useState('')

  useEffect(() => {
    const unsubscribe = onMessage((msg) => {
      if (msg.type === 'projectList') {
        setProjects(msg.projects)
      }
    })
    postMessage({ type: 'getProjectList' })
    return unsubscribe
  }, [postMessage, onMessage])

  const handleCreate = () => {
    const trimmed = newName.trim()
    if (!trimmed) return
    postMessage({ type: 'createProject', name: trimmed })
    setNewName('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleCreate()
  }

  const handleDelete = (projectId: string, name: string) => {
    if (confirm(`"${name}" を削除しますか？`)) {
      postMessage({ type: 'deleteProject', projectId })
    }
  }

  const phaseLabel = (phase: string) => phase.toUpperCase()

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Idea Pipeline</h1>

      <div style={styles.createRow}>
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="新しいアイデアの名前"
          style={styles.input}
        />
        <button type="button" onClick={handleCreate} style={styles.createButton}>
          + 新規作成
        </button>
      </div>

      {projects.length === 0 ? (
        <p style={styles.empty}>プロジェクトがありません。新しいアイデアを追加しましょう。</p>
      ) : (
        <div style={styles.list}>
          {projects.map((project) => (
            <div key={project.id} style={styles.card}>
              <button
                type="button"
                onClick={() => onOpenProject(project.id)}
                style={styles.cardContent}
              >
                <div style={styles.cardHeader}>
                  <span style={styles.projectName}>{project.name}</span>
                  <span style={styles.phaseBadge}>{phaseLabel(project.currentPhase)}</span>
                </div>
                <div style={styles.cardMeta}>
                  更新: {new Date(project.updatedAt).toLocaleDateString('ja-JP')}
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(project.id, project.name)}
                style={styles.deleteButton}
                title="削除"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '24px',
    maxWidth: '640px',
    margin: '0 auto',
  },
  title: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '24px',
  },
  createRow: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
  },
  input: {
    flex: 1,
    padding: '8px 12px',
    background: 'var(--vscode-input-background)',
    color: 'var(--vscode-input-foreground)',
    border: '1px solid var(--vscode-input-border, #444)',
    borderRadius: '4px',
    fontSize: '14px',
    outline: 'none',
  },
  createButton: {
    padding: '8px 16px',
    background: 'var(--vscode-button-background)',
    color: 'var(--vscode-button-foreground)',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    whiteSpace: 'nowrap',
  },
  empty: {
    color: 'var(--vscode-descriptionForeground)',
    textAlign: 'center',
    padding: '40px 0',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  card: {
    display: 'flex',
    alignItems: 'center',
    border: '1px solid var(--vscode-widget-border, #444)',
    borderRadius: '6px',
    overflow: 'hidden',
  },
  cardContent: {
    flex: 1,
    padding: '12px 16px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    color: 'var(--vscode-foreground)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  projectName: {
    fontWeight: 'bold',
    fontSize: '14px',
  },
  phaseBadge: {
    fontSize: '11px',
    padding: '2px 8px',
    borderRadius: '10px',
    background: 'var(--vscode-badge-background)',
    color: 'var(--vscode-badge-foreground)',
  },
  cardMeta: {
    fontSize: '12px',
    color: 'var(--vscode-descriptionForeground)',
    marginTop: '4px',
  },
  deleteButton: {
    padding: '12px 16px',
    background: 'none',
    border: 'none',
    borderLeft: '1px solid var(--vscode-widget-border, #444)',
    color: 'var(--vscode-errorForeground, #f44)',
    cursor: 'pointer',
    fontSize: '16px',
  },
}
