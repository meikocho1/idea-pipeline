import * as vscode from 'vscode'
import type { StorageService } from '../services/storage'
import type { ExtensionToWebviewMessage, WebviewToExtensionMessage } from '../shared/messages'

export class DashboardProvider {
  private panel: vscode.WebviewPanel | null = null

  constructor(
    private extensionUri: vscode.Uri,
    private storage: StorageService,
    private onRefreshSidebar: () => void,
  ) {}

  openDashboard(projectId?: string): void {
    if (this.panel) {
      this.panel.reveal(vscode.ViewColumn.One)
      if (projectId) {
        this.postMessage({ type: 'navigateTo', page: 'dashboard', projectId })
      }
      return
    }

    this.panel = vscode.window.createWebviewPanel(
      'ideaPipelineDashboard',
      'Idea Pipeline',
      vscode.ViewColumn.One,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [vscode.Uri.joinPath(this.extensionUri, 'dist')],
      },
    )

    this.panel.webview.html = this.getHtmlForWebview(this.panel.webview)
    this.panel.webview.onDidReceiveMessage((message: WebviewToExtensionMessage) =>
      this.handleMessage(message),
    )
    this.panel.onDidDispose(() => {
      this.panel = null
    })

    if (projectId) {
      // Send navigateTo after webview is ready
      this.panel.webview.onDidReceiveMessage((message: WebviewToExtensionMessage) => {
        if (message.type === 'ready' && projectId) {
          this.postMessage({ type: 'navigateTo', page: 'dashboard', projectId })
        }
      })
    }
  }

  private async handleMessage(message: WebviewToExtensionMessage): Promise<void> {
    switch (message.type) {
      case 'ready':
        break

      case 'getProjectList': {
        const projects = await this.storage.getAllProjects()
        this.postMessage({ type: 'projectList', projects })
        break
      }

      case 'getProject': {
        const project = await this.storage.getProject(message.projectId)
        if (project) {
          this.postMessage({ type: 'projectData', project })
        }
        break
      }

      case 'createProject': {
        const newProject = await this.storage.createProject(message.name)
        this.postMessage({ type: 'projectData', project: newProject })
        this.postMessage({ type: 'navigateTo', page: 'dashboard', projectId: newProject.id })
        this.onRefreshSidebar()
        break
      }

      case 'updateProject': {
        await this.storage.updateProject(message.project)
        this.onRefreshSidebar()
        break
      }

      case 'deleteProject': {
        await this.storage.deleteProject(message.projectId)
        const projects = await this.storage.getAllProjects()
        this.postMessage({ type: 'projectList', projects })
        this.postMessage({ type: 'navigateTo', page: 'projectList' })
        this.onRefreshSidebar()
        break
      }

      case 'openDashboard': {
        const proj = await this.storage.getProject(message.projectId)
        if (proj) {
          this.postMessage({ type: 'projectData', project: proj })
          this.postMessage({ type: 'navigateTo', page: 'dashboard', projectId: message.projectId })
        }
        break
      }

      case 'advancePhase': {
        const project = await this.storage.getProject(message.projectId)
        if (project) {
          const updated = { ...project, currentPhase: message.toPhase }
          await this.storage.updateProject(updated)
          this.postMessage({ type: 'projectData', project: updated })
          this.onRefreshSidebar()
        }
        break
      }
    }
  }

  private postMessage(message: ExtensionToWebviewMessage): void {
    this.panel?.webview.postMessage(message)
  }

  private getHtmlForWebview(webview: vscode.Webview): string {
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.extensionUri, 'dist', 'webview.js'),
    )
    const nonce = getNonce()

    return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline' ${webview.cspSource}; font-src ${webview.cspSource};">
  <title>Idea Pipeline</title>
  <style>
    :root {
      --vscode-font-family: var(--vscode-editor-font-family, system-ui, sans-serif);
    }
    body {
      margin: 0;
      padding: 0;
      font-family: var(--vscode-font-family);
      color: var(--vscode-foreground);
      background: var(--vscode-editor-background);
    }
    * { box-sizing: border-box; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script nonce="${nonce}" type="module" src="${scriptUri}"></script>
</body>
</html>`
  }
}

function getNonce(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < 32; i++) {
    result += chars[Math.floor(Math.random() * chars.length)]
  }
  return result
}
