import { useState, useEffect, useCallback } from 'react'
import type { Phase } from '../shared/models'
import type { WebviewPage } from '../shared/messages'
import { useVsCodeApi } from './hooks/useVsCode'
import { ProjectList } from './pages/ProjectList'
import { Dashboard } from './pages/Dashboard'

interface AppState {
  page: WebviewPage
  projectId: string | null
}

const INITIAL_STATE: AppState = {
  page: 'projectList',
  projectId: null,
}

export function App() {
  const { onMessage, getState, setState, postMessage } = useVsCodeApi()
  const [appState, setAppState] = useState<AppState>(() => getState<AppState>() ?? INITIAL_STATE)

  const updateState = useCallback(
    (newState: AppState) => {
      setAppState(newState)
      setState(newState)
    },
    [setState],
  )

  useEffect(() => {
    const unsubscribe = onMessage((msg) => {
      if (msg.type === 'navigateTo') {
        updateState({ page: msg.page, projectId: msg.projectId ?? null })
      }
    })
    postMessage({ type: 'ready' })
    return unsubscribe
  }, [onMessage, postMessage, updateState])

  const handleOpenProject = (projectId: string) => {
    postMessage({ type: 'getProject', projectId })
    updateState({ page: 'dashboard', projectId })
  }

  const handleNavigatePhase = (phase: Phase) => {
    const pageMap: Record<Phase, WebviewPage> = {
      validate: 'validate',
      plan: 'plan',
      build: 'build',
      review: 'review',
      shipped: 'dashboard',
      killed: 'dashboard',
    }
    updateState({ page: pageMap[phase], projectId: appState.projectId })
  }

  const handleBack = () => {
    updateState({ page: 'projectList', projectId: null })
  }

  const handleBackToDashboard = () => {
    updateState({ page: 'dashboard', projectId: appState.projectId })
  }

  switch (appState.page) {
    case 'projectList':
      return <ProjectList onOpenProject={handleOpenProject} />

    case 'dashboard':
      return appState.projectId ? (
        <Dashboard
          projectId={appState.projectId}
          onNavigatePhase={handleNavigatePhase}
          onBack={handleBack}
        />
      ) : (
        <ProjectList onOpenProject={handleOpenProject} />
      )

    case 'validate':
    case 'plan':
    case 'build':
    case 'review':
      return (
        <div style={{ padding: '24px', maxWidth: '720px', margin: '0 auto' }}>
          <button
            type="button"
            onClick={handleBackToDashboard}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--vscode-textLink-foreground)',
              cursor: 'pointer',
              fontSize: '14px',
              padding: '4px 8px',
              marginBottom: '16px',
            }}
          >
            ← Dashboard
          </button>
          <h1 style={{ fontSize: '22px', fontWeight: 'bold' }}>
            {appState.page.toUpperCase()} Phase
          </h1>
          <p style={{ color: 'var(--vscode-descriptionForeground)' }}>
            このページはStep 5で実装予定です。
          </p>
        </div>
      )

    default:
      return <ProjectList onOpenProject={handleOpenProject} />
  }
}
