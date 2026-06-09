import 'fastify'
import type { User } from '@prisma/client'

declare module 'fastify' {
  interface FastifyRequest {
    wallet: string | null
    user: User | null
  }
}
