import { prisma } from '../prisma'

// Make sure the auth user has a Profile row, then return it.
// We create it on first use (store creation), so signup stays simple.
export async function ensureProfile(user) {
  const fullName =
    (user.user_metadata && user.user_metadata.full_name) ||
    user.email.split('@')[0] // fallback: part before @ in the email

  return prisma.profile.upsert({
    where: { id: user.id },
    update: {},
    create: {
      id: user.id,
      email: user.email,
      fullName,
    },
  })
}
