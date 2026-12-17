import { expect, test, type Page } from '@playwright/test'

const DRAFT_KEY = 'easylab-next:qpcr-planner:draft:v1'
const EXPERIMENTS_KEY = 'easylab-next:qpcr-planner:experiments:v1'

async function pasteTable(page: Page, text: string) {
  const firstCell = page.getByRole('grid', { name: 'Samples' }).getByLabel('A1')
  await firstCell.click()
  await firstCell.evaluate((node, value) => {
    const data = new DataTransfer()
    data.setData('text/plain', value)
    node.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, clipboardData: data }))
  }, text)
}

test('folder sessions restore their draft without changing explicitly saved experiments', async ({ page }) => {
  const savedExperiments = JSON.stringify([{ name: 'Explicit saved plan', marker: 'unchanged' }])
  await page.addInitScript(({ experimentsKey, experiments }) => {
    ;(window as typeof window & { __easyLabFlush?: () => Promise<boolean> }).__easyLabFlush = async () => true
    Object.assign(window, { electronAPI: {
      getDefaultPaths: async () => ({ dataPath: '/managed/data', attachmentsPath: '/managed/attachments', exportsPath: '/managed/exports' }),
      getAppInfo: async () => ({ name: 'qPCR Planner', version: 'test' }),
    } })
    localStorage.setItem(experimentsKey, experiments)
  }, { experimentsKey: EXPERIMENTS_KEY, experiments: savedExperiments })

  await page.goto('/')
  await expect(page.getByTestId('setup-overlay')).toHaveCount(0)
  await expect(page.getByTestId('open-settings')).toHaveCount(0)
  await pasteTable(page, 'Sample ID\tGroup\n007\tControl\n001 A\tTreatment')
  await page.getByLabel('First row is a header').check()
  await page.getByTestId('continue-samples').click()
  await page.getByTestId('standards-input').fill('3')
  await page.evaluate(async () => {
    await (window as typeof window & { __easyLabCommitEdits?: () => void }).__easyLabCommitEdits?.()
  })
  await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '{}').sampleText, DRAFT_KEY)).toContain('001 A')
  expect(await page.evaluate(key => localStorage.getItem(key), EXPERIMENTS_KEY)).toBe(savedExperiments)

  await page.reload()
  await expect(page.getByRole('grid', { name: 'Samples' }).getByLabel('A2')).toHaveValue('007')
  await expect(page.getByRole('grid', { name: 'Samples' }).getByLabel('A3')).toHaveValue('001 A')
  await expect(page.getByLabel('First row is a header')).toBeChecked()
  await page.getByTestId('continue-samples').click()
  await expect(page.getByTestId('standards-input')).toHaveValue('3')
  expect(await page.evaluate(key => localStorage.getItem(key), EXPERIMENTS_KEY)).toBe(savedExperiments)
})

test('ordinary browser mode ignores a folder draft', async ({ page }) => {
  await page.addInitScript(key => localStorage.setItem(key, JSON.stringify({
    version: 1,
    sampleText: 'Must not open',
    genes: [],
    plateFormat: 384,
  })), DRAFT_KEY)
  await page.goto('/')
  await expect(page.getByRole('grid', { name: 'Samples' }).getByLabel('A1')).toHaveValue('')
})
