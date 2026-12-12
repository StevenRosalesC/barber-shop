import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import dotenv from 'dotenv'

const [, , envFileArg, command, ...commandArgs] = process.argv

if (!envFileArg || !command) {
  console.error('Usage: node ./src/scripts/runWithEnv.mjs <env-file> <command> [...args]')
  process.exit(1)
}

const envPath = path.resolve(process.cwd(), envFileArg)
const env = { ...process.env }

if (fs.existsSync(envPath)) {
  const parsed = dotenv.parse(fs.readFileSync(envPath))
  Object.assign(env, parsed)
} else if (env.DEMO_MODE !== 'true' && env.DEMO_MODE !== '1') {
  console.error(
    `❌ No se encontró ${envFileArg}. Créalo desde la plantilla:\n   cp ${envFileArg}.example ${envFileArg}`,
  )
  process.exit(1)
}

if (command === 'next' && commandArgs[0] === 'dev') {
  env.NODE_ENV = 'development'
}

if (!env.NODE_OPTIONS?.includes('--no-deprecation')) {
  env.NODE_OPTIONS = env.NODE_OPTIONS
    ? `${env.NODE_OPTIONS} --no-deprecation`
    : '--no-deprecation'
}

const child = spawn(command, commandArgs, {
  stdio: 'inherit',
  env,
  shell: process.platform === 'win32',
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    if (!child.killed) {
      child.kill(signal)
    }
  })
}

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
    return
  }
  process.exit(code ?? 0)
})
