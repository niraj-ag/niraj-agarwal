import { describe, expect, it } from 'vitest'
import { workSections } from './portfolio'

describe('portfolio content', () => {
  it('uses explicit status semantics and posters for every project video', () => {
    const projects = workSections.flatMap((section) => section.items)

    expect(projects).toHaveLength(5)
    for (const project of projects) {
      expect(['live', 'internal']).toContain(project.status)
      if (project.preview.type === 'video') {
        expect(project.preview.poster).toBeTruthy()
      }
    }
  })
})
