import { chromium } from 'playwright'
import path from 'path'

let browserContext = null
let lastChecked = 0
const SESSION_TTL = 10 * 60 * 1000 // 10 minutes in milliseconds

async function getContext() {
  const userDataDir = path.resolve('./.fusion_session')
  if (!browserContext) {
    browserContext = await chromium.launchPersistentContext(userDataDir, {
      headless: true,
      args: ['--no-sandbox']
    })
  }
  return browserContext
}

export async function ensureFusionSession(force = false) {
  const now = Date.now()
  
  // If we checked recently and aren't forcing a refresh, just skip!
  if (!force && (now - lastChecked < SESSION_TTL)) {
    return
  }

  const context = await getContext()
  const page = context.pages()[0] || await context.newPage()

  console.log('🔍 Validating session with Huawei...')
  await page.goto('https://sg5.fusionsolar.huawei.com/pvmswebsite/login/build/index.html', { 
    waitUntil: 'networkidle' 
  })

  if (page.url().includes('cloud.html')) {
    console.log('✅ Session is still valid.')
    lastChecked = Date.now()
    return
  }

  console.log('🔐 Session expired. Logging in...')
  await page.getByRole('textbox', { name: /username|email/i }).fill(process.env.FUSION_USER)
  await page.getByRole('textbox', { name: /password/i }).fill(process.env.FUSION_PASS)
  await page.locator('#btn_outerverify').click()

  await page.waitForURL('**/cloud.html**', { timeout: 60000 })
  lastChecked = Date.now()
}

export async function fusionFetch(url) {
  // Ensure session exists (this will now skip if checked recently)
  await ensureFusionSession()
  
  const context = await getContext()
  const page = context.pages()[0]

  try {
    return await page.evaluate(async (fetchUrl) => {
      const res = await fetch(fetchUrl, {
        headers: { 'X-Requested-With': 'XMLHttpRequest' }
      })
      const text = await res.text()
      // If Huawei sends back HTML instead of JSON, the session is dead
      if (text.trim().startsWith('<')) throw new Error('SESSION_EXPIRED')
      return JSON.parse(text)
    }, url)
  } catch (err) {
    if (err.message === 'SESSION_EXPIRED') {
      console.log('⚠️ Session died mid-request. Forcing re-login...')
      await ensureFusionSession(true) // Force the login
      return fusionFetch(url) // Retry once
    }
    throw err
  }
}