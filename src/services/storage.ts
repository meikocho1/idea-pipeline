import * as vscode from 'vscode'
import * as path from 'path'
import { type IdeaProject, type ProjectIndex, type ProjectIndexEntry, createEmptyProject } from '../shared/models'

const PIPELINE_DIR = '.idea-pipeline'
const INDEX_FILE = 'index.json'

export class StorageService {
  private pipelineUri: vscode.Uri

  constructor(private workspaceRoot: vscode.Uri) {
    this.pipelineUri = vscode.Uri.joinPath(workspaceRoot, PIPELINE_DIR)
  }

  private get indexUri(): vscode.Uri {
    return vscode.Uri.joinPath(this.pipelineUri, INDEX_FILE)
  }

  private projectUri(id: string): vscode.Uri {
    return vscode.Uri.joinPath(this.pipelineUri, `${id}.json`)
  }

  async ensureDirectory(): Promise<void> {
    try {
      await vscode.workspace.fs.createDirectory(this.pipelineUri)
    } catch {
      // directory already exists
    }
  }

  async readIndex(): Promise<ProjectIndex> {
    try {
      const data = await vscode.workspace.fs.readFile(this.indexUri)
      return JSON.parse(Buffer.from(data).toString('utf-8'))
    } catch {
      return { projects: [] }
    }
  }

  private async writeIndex(index: ProjectIndex): Promise<void> {
    await this.ensureDirectory()
    const data = Buffer.from(JSON.stringify(index, null, 2), 'utf-8')
    await vscode.workspace.fs.writeFile(this.indexUri, data)
  }

  async getAllProjects(): Promise<IdeaProject[]> {
    const index = await this.readIndex()
    const projects: IdeaProject[] = []
    for (const entry of index.projects) {
      const project = await this.getProject(entry.id)
      if (project) {
        projects.push(project)
      }
    }
    return projects
  }

  async getProject(id: string): Promise<IdeaProject | null> {
    try {
      const data = await vscode.workspace.fs.readFile(this.projectUri(id))
      return JSON.parse(Buffer.from(data).toString('utf-8'))
    } catch {
      return null
    }
  }

  async createProject(name: string): Promise<IdeaProject> {
    const id = `proj_${generateId()}`
    const project = createEmptyProject(id, name)

    await this.ensureDirectory()
    await this.writeProject(project)

    const index = await this.readIndex()
    const entry: ProjectIndexEntry = {
      id: project.id,
      name: project.name,
      currentPhase: project.currentPhase,
      updatedAt: project.updatedAt,
    }
    const updatedIndex: ProjectIndex = {
      projects: [...index.projects, entry],
    }
    await this.writeIndex(updatedIndex)

    return project
  }

  async updateProject(project: IdeaProject): Promise<void> {
    const updated: IdeaProject = {
      ...project,
      updatedAt: new Date().toISOString(),
    }
    await this.writeProject(updated)

    const index = await this.readIndex()
    const updatedProjects = index.projects.map((entry) =>
      entry.id === updated.id
        ? { id: updated.id, name: updated.name, currentPhase: updated.currentPhase, updatedAt: updated.updatedAt }
        : entry
    )
    await this.writeIndex({ projects: updatedProjects })
  }

  async deleteProject(id: string): Promise<void> {
    try {
      await vscode.workspace.fs.delete(this.projectUri(id))
    } catch {
      // file may not exist
    }

    const index = await this.readIndex()
    const updatedIndex: ProjectIndex = {
      projects: index.projects.filter((entry) => entry.id !== id),
    }
    await this.writeIndex(updatedIndex)
  }

  private async writeProject(project: IdeaProject): Promise<void> {
    const data = Buffer.from(JSON.stringify(project, null, 2), 'utf-8')
    await vscode.workspace.fs.writeFile(this.projectUri(project.id), data)
  }
}

function generateId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < 8; i++) {
    result += chars[Math.floor(Math.random() * chars.length)]
  }
  return result
}
