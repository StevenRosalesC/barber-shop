import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import { resetAndSeedDemo } from '../lib/demoSeed'

async function run() {
  process.env.SKIP_DEMO_AUTO_SEED = 'true'
  console.log('🔄 Starting demo database reset & seed...')
  const payload = await getPayload({ config })

  try {
    const summary = await resetAndSeedDemo(payload)
    console.log('✅ Demo environment reset completed:', JSON.stringify(summary, null, 2))
    process.exit(0)
  } catch (error) {
    console.error('❌ Demo reset failed:', error)
    process.exit(1)
  }
}

run()
