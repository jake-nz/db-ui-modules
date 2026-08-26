'use server'
import { sql } from 'kysely'
import { database } from '@database'

export const verifyEmail = async (token: string) => {
  const user = await database
    .selectFrom('users')
    .select(['id', 'emailVerifiedAt'])
    .where('verificationToken', '=', token)
    .where('verificationTokenExpiresAt', 'is not', null)
    .where('verificationTokenExpiresAt', '>', sql<Date>`now()`)
    .executeTakeFirst()

  if (!user) return { error: 'Invalid or expired verification link' }

  await database
    .updateTable('users')
    .set({
      emailVerifiedAt: user.emailVerifiedAt ?? new Date(),
      verificationToken: null,
      verificationTokenExpiresAt: null
    })
    .where('id', '=', user.id)
    .execute()

  return { success: true }
}
