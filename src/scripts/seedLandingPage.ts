import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import { defaultBusinessInfoData, defaultLandingData } from '../lib/defaultSeedData'

export { defaultBusinessInfoData, defaultLandingData }

async function seedGlobals() {
  console.log('🌱 Starting Globals seed process...')
  const payload = await getPayload({ config })

  try {
    // 1. Seed or update Business Info Global
    const updatedBusiness = await payload.updateGlobal({
      slug: 'business-info',
      data: defaultBusinessInfoData as any,
    })
    console.log('✅ Business Info successfully seeded/updated!')
    console.log('✨ Brand name:', updatedBusiness?.brandName)

    // 2. Seed or update Landing Page Global
    const updatedLanding = await payload.updateGlobal({
      slug: 'landing-page',
      data: defaultLandingData as any,
    })
    console.log('✅ Landing Page data successfully seeded/updated!')
    console.log('✨ Hero title:', updatedLanding.hero?.title)

    process.exit(0)
  } catch (error) {
    console.error('❌ Error seeding globals:', error)
    process.exit(1)
  }
}

seedGlobals()
