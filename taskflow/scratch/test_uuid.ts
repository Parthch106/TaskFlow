import { z } from 'zod'

const schema = z.string().uuid()
const id = '44444444-4444-4444-4444-444444444444'

try {
  schema.parse(id)
  console.log('Valid UUID')
} catch (err) {
  console.error('Invalid UUID:', err)
}
