'use server'
import bcrypt from 'bcrypt'
import { sql } from 'kysely'
import { database } from '@database'
import { sendEmail } from '../utils/sendEmail'
import { sendVerificationEmail } from '../utils/sendVerificationEmail'

export type SignupDetails = {
  firstName: string
  lastName: string
  email: string
  password: string
  redirectTo: string
}

export const signup = async ({ firstName, lastName, email, password, redirectTo }: SignupDetails) => {
  const normalisedEmail = email.trim().toLowerCase()
  const name = `${firstName.trim()} ${lastName.trim()}`.trim()

  if (!firstName.trim() || !lastName.trim()) return { error: 'Please enter your first and last name' }
  if (!normalisedEmail) return { error: 'Please enter your email' }
  if (password.length < 6) return { error: 'Passwords must be at least 6 characters' }

  const existing = await database
    .selectFrom('users')
    .select(['id', 'emailVerifiedAt'])
    .where(sql<string>`lower(email)`, '=', normalisedEmail)
    .executeTakeFirst()

  const hashedPassword = await bcrypt.hash(password, 10)

  if (existing) {
    // Don't reveal that the email is taken - tell the owner of the address instead
    if (existing.emailVerifiedAt) {
      await sendEmail({
        to: normalisedEmail,
        subject: 'You already have an account',
        html: `
          <div>
            <h1>You already have an account</h1>
            <p>Someone tried to sign up with this email address, but an account already exists.</p>
            <p>If that was you, sign in instead. If you've forgotten your password, use the reset password link on the sign in page.</p>
          </div>
        `
      })
      return { success: true }
    }

    // Signed up before but never verified. Nobody has proved they own the address yet,
    // so let this attempt replace the unclaimed details and send a fresh link
    await database
      .updateTable('users')
      .set({ name, password: hashedPassword })
      .where('id', '=', existing.id)
      .execute()

    await sendVerificationEmail({ userId: existing.id, email: normalisedEmail, name, redirectTo })
    return { success: true }
  }

  const user = await database
    .insertInto('users')
    .values({ name, email: normalisedEmail, password: hashedPassword })
    .returning('id')
    .executeTakeFirstOrThrow()

  await sendVerificationEmail({ userId: user.id, email: normalisedEmail, name, redirectTo })

  return { success: true }
}
