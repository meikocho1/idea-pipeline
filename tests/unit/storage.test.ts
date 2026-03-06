import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createEmptyProject, type IdeaProject, type ProjectIndex } from '../../src/shared/models'

// In-memory filesystem mock for testing storage logic
class MockStorageService {
  private files = new Map<string, string>()
  private basePath: string

  constructor(basePath: string) {
    this.basePath = basePath
  }

  private indexPath(): string {
    return `${this.basePath}/.idea-pipeline/index.json`
  }

  private projectPath(id: string): string {
    return `${this.basePath}/.idea-pipeline/${id}.json`
  }

  async readIndex(): Promise<ProjectIndex> {
    const data = this.files.get(this.indexPath())
    if (!data) return { projects: [] }
    return JSON.parse(data)
  }

  private async writeIndex(index: ProjectIndex): Promise<void> {
    this.files.set(this.indexPath(), JSON.stringify(index, null, 2))
  }

  async getProject(id: string): Promise<IdeaProject | null> {
    const data = this.files.get(this.projectPath(id))
    if (!data) return null
    return JSON.parse(data)
  }

  async createProject(name: string): Promise<IdeaProject> {
    const id = `proj_${Math.random().toString(36).slice(2, 10)}`
    const project = createEmptyProject(id, name)

    this.files.set(this.projectPath(id), JSON.stringify(project, null, 2))

    const index = await this.readIndex()
    index.projects.push({
      id: project.id,
      name: project.name,
      currentPhase: project.currentPhase,
      updatedAt: project.updatedAt,
    })
    await this.writeIndex(index)

    return project
  }

  async updateProject(project: IdeaProject): Promise<void> {
    const updated = { ...project, updatedAt: new Date().toISOString() }
    this.files.set(this.projectPath(updated.id), JSON.stringify(updated, null, 2))

    const index = await this.readIndex()
    const updatedProjects = index.projects.map((entry) =>
      entry.id === updated.id
        ? { id: updated.id, name: updated.name, currentPhase: updated.currentPhase, updatedAt: updated.updatedAt }
        : entry
    )
    await this.writeIndex({ projects: updatedProjects })
  }

  async deleteProject(id: string): Promise<void> {
    this.files.delete(this.projectPath(id))
    const index = await this.readIndex()
    await this.writeIndex({
      projects: index.projects.filter((entry) => entry.id !== id),
    })
  }

  async getAllProjects(): Promise<IdeaProject[]> {
    const index = await this.readIndex()
    const projects: IdeaProject[] = []
    for (const entry of index.projects) {
      const p = await this.getProject(entry.id)
      if (p) projects.push(p)
    }
    return projects
  }
}

describe('StorageService (mock)', () => {
  let storage: MockStorageService

  beforeEach(() => {
    storage = new MockStorageService('/workspace')
  })

  it('creates a project and adds to index', async () => {
    const project = await storage.createProject('My Idea')

    expect(project.name).toBe('My Idea')
    expect(project.id).toMatch(/^proj_/)
    expect(project.currentPhase).toBe('validate')

    const index = await storage.readIndex()
    expect(index.projects).toHaveLength(1)
    expect(index.projects[0].name).toBe('My Idea')
  })

  it('retrieves a project by id', async () => {
    const created = await storage.createProject('Test')
    const retrieved = await storage.getProject(created.id)

    expect(retrieved).not.toBeNull()
    expect(retrieved!.id).toBe(created.id)
    expect(retrieved!.name).toBe('Test')
  })

  it('returns null for non-existent project', async () => {
    const result = await storage.getProject('proj_nonexistent')
    expect(result).toBeNull()
  })

  it('updates a project', async () => {
    const project = await storage.createProject('Update Test')
    const updated = { ...project, name: 'Updated Name', currentPhase: 'plan' as const }

    await storage.updateProject(updated)

    const retrieved = await storage.getProject(project.id)
    expect(retrieved!.name).toBe('Updated Name')
    expect(retrieved!.currentPhase).toBe('plan')

    const index = await storage.readIndex()
    expect(index.projects[0].name).toBe('Updated Name')
    expect(index.projects[0].currentPhase).toBe('plan')
  })

  it('deletes a project', async () => {
    const project = await storage.createProject('Delete Me')
    await storage.deleteProject(project.id)

    const retrieved = await storage.getProject(project.id)
    expect(retrieved).toBeNull()

    const index = await storage.readIndex()
    expect(index.projects).toHaveLength(0)
  })

  it('handles multiple projects', async () => {
    await storage.createProject('Project A')
    await storage.createProject('Project B')
    await storage.createProject('Project C')

    const all = await storage.getAllProjects()
    expect(all).toHaveLength(3)

    const index = await storage.readIndex()
    expect(index.projects).toHaveLength(3)
  })

  it('creates empty project with correct structure', async () => {
    const project = await storage.createProject('Structure Test')

    expect(project.validate.problem).toBe('')
    expect(project.validate.pcvScore).toEqual({ price: 0, quality: 0, performance: 0, convenience: 0 })
    expect(project.plan.mvpFeatures).toEqual([])
    expect(project.build.tasks).toEqual([])
    expect(project.review.decision).toBeNull()
  })
})
