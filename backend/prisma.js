import { PrismaClient } from '@prisma/client'

// One Prisma client for the whole app.
// In development, hot reload runs files again and again, so we reuse the
// same client from globalThis to avoid too many database connections.
const globalForPrisma = globalThis

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
