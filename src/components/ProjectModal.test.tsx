import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ProjectModal from './ProjectModal'
import { workSections } from '../data/portfolio'

describe('project modal', () => {
  it('closes with Escape and restores scroll and trigger focus', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const project = workSections[0].items[0]
    const trigger = document.createElement('button')
    document.body.append(trigger)
    document.body.style.overflow = 'clip'
    trigger.focus()

    const view = render(<ProjectModal project={project} onClose={onClose} />)
    expect(screen.getByRole('dialog', { name: 'RDV AI showcase' })).toBeInTheDocument()
    expect(document.body.style.overflow).toBe('hidden')

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledOnce()

    view.unmount()
    expect(trigger).toHaveFocus()
    expect(document.body.style.overflow).toBe('clip')
    trigger.remove()
  })
})
