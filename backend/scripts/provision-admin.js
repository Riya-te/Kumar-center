/**
 * Secure First-Admin Provisioning Script for Kumar Center.
 *
 * Usage (interactive, recommended — password is NOT echoed or stored in shell history):
 *   npm run provision-admin
 *
 * Or via environment variables in automated deployment pipelines (never commit .env):
 *   ADMIN_EMAIL=owner@yourdomain.com ADMIN_PASSWORD='...' npm run provision-admin
 *
 * Pass `--reset` to rotate an existing admin's credentials and revoke all active sessions.
 */
require('dotenv').config()

const readline = require('readline')
const { initStore, getStore, saveStore, appendActivity, closeStore } = require('../src/store/db')
const { hashPassword, validateStrongPassword } = require('../src/middleware/security')

function promptLine(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close()
      resolve(answer.trim())
    })
  })
}

function promptHidden(question) {
  return new Promise((resolve) => {
    const stdin = process.stdin
    const stdout = process.stdout
    let value = ''

    // Ensure clean visible prompt text (never masked to asterisks)
    stdout.write(question)
    stdin.setRawMode(true)
    stdin.resume()
    stdin.setEncoding('utf8')

    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n') {
          stdin.setRawMode(false)
          stdin.pause()
          stdin.removeListener('data', onData)
          stdout.write('\n')
          resolve(value)
          return
        }
        // Ctrl+C cancels cleanly without saving anything
        if (ch === '\u0003') {
          stdin.setRawMode(false)
          stdin.pause()
          stdin.removeListener('data', onData)
          stdout.write('\n')
          process.exit(130)
        }
        // Backspace / Delete removes last typed character safely on Windows & POSIX
        if (ch === '\u0008' || ch === '\u007f') {
          if (value.length > 0) {
            value = value.slice(0, -1)
            stdout.write('\b \b')
          }
          continue
        }
        // Skip remaining control characters / escape codes
        if (ch < ' ') continue
        value += ch
        stdout.write('*')
      }
    }

    stdin.on('data', onData)
  })
}

async function run() {
  const allowReset = process.argv.includes('--reset')
  // Strict mode guarantees provisioning NEVER silently writes to store.json when MONGODB_URI is set.
  await initStore({ strict: true })
  const store = getStore()

  if (store.adminAuth?.passwordHash && !allowReset) {
    console.error(
      '[Provision] An admin account is already configured. Pass --reset to rotate credentials and invalidate active sessions.',
    )
    process.exit(1)
  }

  let email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  let password = process.env.ADMIN_PASSWORD || ''

  if (!email) {
    email = (await promptLine('Enter admin email: ')).toLowerCase()
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('[Provision] Invalid email address.')
    process.exit(1)
  }

  if (!password) {
    if (!process.stdin.isTTY) {
      console.error(
        '[Provision] No TTY detected. Supply ADMIN_PASSWORD via environment variable.',
      )
      process.exit(1)
    }
    password = await promptHidden('Enter strong admin password (hidden): ')
    const confirm = await promptHidden('Confirm admin password (hidden): ')
    if (password !== confirm) {
      console.error('[Provision] Passwords do not match.')
      process.exit(1)
    }
  }

  const weakMsg = validateStrongPassword(password)
  if (weakMsg) {
    console.error(`[Provision] ${weakMsg}`)
    process.exit(1)
  }

  store.adminAuth = {
    email,
    passwordHash: hashPassword(password),
    role: 'owner',
    failedAttempts: 0,
    lockedUntil: null,
    passwordChangedAt: new Date().toISOString(),
  }
  // Revoke any previous sessions on provision/reset
  store.sessions = []
  appendActivity(allowReset ? 'Admin credentials rotated' : 'Admin account provisioned', 'CLI setup')
  await saveStore(store)

  console.log(
    '[Provision] Admin account saved securely. Password hash stored; active sessions cleared.',
  )
  await closeStore()
  process.exit(0)
}

run().catch(async (err) => {
  console.error('[Provision] Failed:', err.message)
  await closeStore()
  process.exit(1)
})
