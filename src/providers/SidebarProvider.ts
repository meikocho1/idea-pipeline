import * as vscode from 'vscode'
import type { StorageService } from '../services/storage'
import type { IdeaProject, Phase } from '../shared/models'
import { getPhaseCompleteness } from '../services/gateRules'

const PHASE_ORDER: Phase[] = ['validate', 'plan', 'build', 'review']

const PHASE_LABELS: Record<string, string> = {
  validate: 'Validate',
  plan: 'Plan',
  build: 'Build',
  review: 'Review',
}

export class SidebarProvider implements vscode.TreeDataProvider<ProjectItem | PhaseItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<void>()
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event

  constructor(private storage: StorageService) {}

  refresh(): void {
    this._onDidChangeTreeData.fire()
  }

  getTreeItem(element: ProjectItem | PhaseItem): vscode.TreeItem {
    return element
  }

  async getChildren(element?: ProjectItem | PhaseItem): Promise<(ProjectItem | PhaseItem)[]> {
    if (!element) {
      const projects = await this.storage.getAllProjects()
      return projects.map((p) => new ProjectItem(p))
    }

    if (element instanceof ProjectItem) {
      return PHASE_ORDER.map((phase) => {
        const completeness = getPhaseCompleteness(element.project, phase)
        return new PhaseItem(element.project.id, phase, completeness.percentage)
      })
    }

    return []
  }
}

export class ProjectItem extends vscode.TreeItem {
  constructor(public readonly project: IdeaProject) {
    const currentPhase = project.currentPhase.toUpperCase()
    const completeness = getPhaseCompleteness(project, project.currentPhase)
    const label = `${project.name} [${currentPhase} ${completeness.percentage}%]`

    super(label, vscode.TreeItemCollapsibleState.Collapsed)
    this.contextValue = 'project'
    this.tooltip = `${project.name}\nPhase: ${currentPhase}\nCreated: ${project.createdAt}`
    this.iconPath = new vscode.ThemeIcon('lightbulb')

    this.command = {
      command: 'ideaPipeline.openDashboard',
      title: 'Open Dashboard',
      arguments: [project.id],
    }
  }
}

class PhaseItem extends vscode.TreeItem {
  constructor(
    public readonly projectId: string,
    public readonly phase: Phase,
    percentage: number,
  ) {
    const label = `${PHASE_LABELS[phase] ?? phase}  ${percentage}%`
    super(label, vscode.TreeItemCollapsibleState.None)

    this.contextValue = 'phase'

    if (percentage === 100) {
      this.iconPath = new vscode.ThemeIcon('check', new vscode.ThemeColor('charts.green'))
    } else if (percentage > 0) {
      this.iconPath = new vscode.ThemeIcon('circle-outline', new vscode.ThemeColor('charts.yellow'))
    } else {
      this.iconPath = new vscode.ThemeIcon('circle-outline')
    }
  }
}
