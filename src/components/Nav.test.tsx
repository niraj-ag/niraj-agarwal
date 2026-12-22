import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import Nav from './Nav'

describe('mobile navigation', () => {
  it('traps focus, closes on Escape, and restores focus and scroll state', async () => {
    const user = userEvent.setup()
    document.body.style.overflow = 'clip'
    render(
      <MemoryRouter>
        <Nav />
      </MemoryRouter>,
    )

    const toggle = screen.getByRole('button', { name: 'Open menu' })
    await user.click(toggle)

    const dialog = screen.getByRole('dialog', { name: 'Site navigation' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(document.body.style.overflow).toBe('hidden')

    const firstLink = within(dialog).getByRole('link', { name: 'The Builder' })
    const lastLink = within(dialog).getByRole('link', { name: 'Book a Call' })
    await waitFor(() => expect(firstLink).toHaveFocus())

    await user.keyboard('{Shift>}{Tab}{/Shift}')
    expect(lastLink).toHaveFocus()

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(toggle).toHaveFocus()
    expect(document.body.style.overflow).toBe('clip')
  })
})
