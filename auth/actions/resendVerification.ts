'use server'
import { sql } from 'kysely'
import { database } from '@database'
import { sendVerificationEmail } from '../utils/sendVerificationEmail'

export const resendVerification = async ({ email, redirectTo }: { email: string; redirectTo: string }) => {
  const user = await database
    .selectFrom('users')
    .select(['id', 'email', 'name', 'emailVerifiedAt'])
    .where(sql<string>`lower(email)`, '=', email.trim().toLowerCase())
    .executeTakeFirst()

  // Don't reveal whether the email exists, or whether it's already verified
  if (!user?.email || user.emailVerifiedAt) return { success: true }

  await sendVerificationEmail({ userId: user.id, email: user.email, name: user.name, redirectTo })

  return { success: true }
}
