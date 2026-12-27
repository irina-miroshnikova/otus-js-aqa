import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from '@jest/globals'
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright'

const BOOKS_URL = 'https://demoqa.com/books'
const LOGIN_URL = 'https://demoqa.com/login'

let browser: Browser
let context: BrowserContext
let page: Page

beforeAll(async () => {
  browser = await chromium.launch({ headless: true })
})

beforeEach(async () => {
  context = await browser.newContext()
  page = await context.newPage()
})

afterEach(async () => {
  await context?.close()
})

afterAll(async () => {
  await browser?.close()
})

describe('Book Store UI', () => {
  test('should display the book catalog', async () => {
    await page.goto(BOOKS_URL, {
      waitUntil: 'domcontentloaded'
    })

    const catalog = page.getByRole('table')
    const book = catalog.getByRole('link', {
      name: 'Git Pocket Guide',
      exact: true
    })

    await book.waitFor({ state: 'visible' })

    expect(await book.isVisible()).toBe(true)
    expect(await catalog.getByRole('link').count()).toBeGreaterThan(0)
  })

  test('should filter books by title', async () => {
    await page.goto(BOOKS_URL, {
      waitUntil: 'domcontentloaded'
    })

    const catalog = page.getByRole('table')
    const unrelatedBook = catalog.getByRole('link', {
      name: 'Git Pocket Guide',
      exact: true
    })

    await unrelatedBook.waitFor({ state: 'visible' })

    await page.getByPlaceholder('Type to search').fill('JavaScript')
    await unrelatedBook.waitFor({ state: 'hidden' })

    const titles = await catalog.getByRole('link').allTextContents()

    expect(titles.sort()).toEqual(
      [
        'Learning JavaScript Design Patterns',
        'Speaking JavaScript',
        'Programming JavaScript Applications',
        'Eloquent JavaScript, Second Edition'
      ].sort()
    )
  })

  test('should display no books for an unmatched search', async () => {
    await page.goto(BOOKS_URL, {
      waitUntil: 'domcontentloaded'
    })

    const books = page.getByRole('table').getByRole('link')

    await books.first().waitFor({ state: 'visible' })

    await page.getByPlaceholder('Type to search').fill('qa-book-does-not-exist-2026')
    await books.first().waitFor({ state: 'hidden' })

    expect(await books.count()).toBe(0)
  })

  test('should display correct book details', async () => {
    await page.goto(BOOKS_URL, {
      waitUntil: 'domcontentloaded'
    })

    await page
      .getByRole('link', {
        name: 'Git Pocket Guide',
        exact: true
      })
      .click()

    const isbn = page.getByText('9781449325862', { exact: true })

    await isbn.waitFor({ state: 'visible' })

    expect(await isbn.isVisible()).toBe(true)
    expect(await page.getByText('Git Pocket Guide', { exact: true }).isVisible()).toBe(true)
    expect(await page.getByText('Richard E. Silverman', { exact: true }).isVisible()).toBe(true)
    expect(await page.getByText("O'Reilly Media", { exact: true }).isVisible()).toBe(true)
  })

  test('should reject login with invalid credentials', async () => {
    await page.goto(LOGIN_URL, {
      waitUntil: 'domcontentloaded'
    })

    await page.getByPlaceholder('UserName').fill('qa_nonexistent_example_2026')
    await page.getByPlaceholder('Password').fill('NotARealPassword-2026!')

    await page
      .getByRole('button', {
        name: 'Login',
        exact: true
      })
      .click()

    const errorMessage = page.getByText('Invalid username or password!', {
      exact: true
    })

    await errorMessage.waitFor({ state: 'visible' })

    expect(await errorMessage.isVisible()).toBe(true)
    expect(page.url()).toBe(LOGIN_URL)
  })
})
