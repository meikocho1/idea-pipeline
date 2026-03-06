import type { IdeaProject, Phase } from './models'

// Extension -> Webview
export type ExtensionToWebviewMessage =
  | { type: 'projectList'; projects: IdeaProject[] }
  | { type: 'projectData'; project: IdeaProject }
  | { type: 'navigateTo'; page: WebviewPage; projectId?: string }

// Webview -> Extension
export type WebviewToExtensionMessage =
  | { type: 'ready' }
  | { type: 'getProjectList' }
  | { type: 'getProject'; projectId: string }
  | { type: 'createProject'; name: string }
  | { type: 'updateProject'; project: IdeaProject }
  | { type: 'deleteProject'; projectId: string }
  | { type: 'openDashboard'; projectId: string }
  | { type: 'advancePhase'; projectId: string; toPhase: Phase }

export type WebviewPage =
  | 'projectList'
  | 'dashboard'
  | 'validate'
  | 'plan'
  | 'build'
  | 'review'
