import * as vscode from 'vscode'
import { StorageService } from './services/storage'
import { SidebarProvider } from './providers/SidebarProvider'
import { DashboardProvider } from './providers/DashboardProvider'

export function activate(context: vscode.ExtensionContext) {
  const workspaceFolder = vscode.workspace.workspaceFolders?.[0]
  if (!workspaceFolder) {
    vscode.window.showWarningMessage('Idea Pipeline: ワークスペースフォルダを開いてください')
    return
  }

  const storage = new StorageService(workspaceFolder.uri)
  const sidebarProvider = new SidebarProvider(storage)
  const dashboardProvider = new DashboardProvider(
    context.extensionUri,
    storage,
    () => sidebarProvider.refresh(),
  )

  const treeView = vscode.window.createTreeView('ideaPipelineProjects', {
    treeDataProvider: sidebarProvider,
    showCollapseAll: true,
  })

  context.subscriptions.push(
    treeView,
    vscode.commands.registerCommand('ideaPipeline.newProject', async () => {
      const name = await vscode.window.showInputBox({
        prompt: 'プロジェクト名を入力',
        placeHolder: 'My Awesome Idea',
        validateInput: (value) => (value.trim() ? null : '名前を入力してください'),
      })
      if (name) {
        const project = await storage.createProject(name.trim())
        sidebarProvider.refresh()
        dashboardProvider.openDashboard(project.id)
      }
    }),

    vscode.commands.registerCommand('ideaPipeline.openDashboard', (projectId?: string) => {
      dashboardProvider.openDashboard(projectId)
    }),

    vscode.commands.registerCommand('ideaPipeline.deleteProject', async (item: any) => {
      if (!item?.project?.id) return
      const answer = await vscode.window.showWarningMessage(
        `"${item.project.name}" を削除しますか？`,
        { modal: true },
        '削除',
      )
      if (answer === '削除') {
        await storage.deleteProject(item.project.id)
        sidebarProvider.refresh()
      }
    }),

    vscode.commands.registerCommand('ideaPipeline.refresh', () => {
      sidebarProvider.refresh()
    }),
  )
}

export function deactivate() {}
