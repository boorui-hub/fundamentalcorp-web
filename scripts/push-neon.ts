import { getPayload } from 'payload'
import config from '../payload.config'

async function main() {
  process.env.NODE_ENV = 'development'
  await getPayload({ config })
  console.log('Schema pushed successfully')
  process.exit(0)
}

main()
