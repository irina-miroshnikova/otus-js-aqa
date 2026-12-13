import { randomBytes } from 'node:crypto'

const config = {
  baseUrl: process.env.API_BASE_URL || 'https://bookstore.demoqa.com',
  userName: process.env.TEST_USER_PREFIX || 'otus_services',
  password: `Qa1!${randomBytes(16).toString('hex')}`
}

export default Object.freeze(config)
