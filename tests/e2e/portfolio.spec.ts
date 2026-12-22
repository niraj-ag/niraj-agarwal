import { expect, test } from '@playwright/test'

test('home stays usable at the mobile, tablet, and desktop breakpoints', async ({ page }) => {
  for (const width of [320, 375, 390, 414, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'NIRAJ', level: 1 })).toBeVisible()
    await expect(page.locator('.hero-cube-wrapper')).toBeVisible()
    await expect(page.locator('.mirror-sticker')).toHaveCount(54)
    expect(
      await page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),
    ).toBe(true)

    if (width < 769) {
      const toggle = page.getByRole('button', { name: 'Open menu' })
      await toggle.click()
      await expect(page.getByRole('dialog', { name: 'Site navigation' })).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog', { name: 'Site navigation' })).toHaveCount(0)
      await expect(toggle).toBeFocused()
    }
  }
})

test('original cube renders its graphite face assembly', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.hero-cube-wrapper')).toBeVisible()
  await expect(page.locator('.mirror-sticker')).toHaveCount(54)
})

test('reduced motion disables smooth scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  expect(await page.evaluate('getComputedStyle(document.documentElement).scrollBehavior')).toBe('auto')
})

test('project dialog uses typed status and returns focus; contact route loads', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/#work')

  const trigger = page.getByRole('button', { name: 'Open FreshEra Console showcase' })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'FreshEra Console showcase' })
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('.showcase-status-dot')).toHaveClass(/--live/)

  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()

  await page.goto('/contact')
  await expect(page.getByRole('heading', { name: "Let's Build" })).toBeVisible()
  await expect(page).toHaveTitle('Book a Call — Niraj')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://niraj-agarwal.vercel.app/contact',
  )
  await expect(page.getByRole('link', { name: 'Resume ↗' })).toHaveAttribute(
    'href',
    '/Niraj-Agarwal-Resume.pdf',
  )
})
