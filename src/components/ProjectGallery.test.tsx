import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ProjectGallery from './ProjectGallery'

describe('project gallery', () => {
  it('wraps between images and opens the selected item', () => {
    const onPreview = vi.fn()
    const items = [
      { type: 'media' as const, src: '/one.webp' },
      { type: 'media' as const, src: '/two.webp' },
      { type: 'media' as const, src: '/three.webp' },
    ]

    render(<ProjectGallery items={items} name="Demo" onPreview={onPreview} />)
    expect(screen.getByText('01 / 03')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Previous image' }))
    expect(screen.getByText('03 / 03')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Next image' }))
    expect(screen.getByText('01 / 03')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Next image' }))
    fireEvent.click(screen.getByRole('button', { name: 'Preview gallery item 2' }))
    expect(onPreview).toHaveBeenCalledWith(1)
  })
})
