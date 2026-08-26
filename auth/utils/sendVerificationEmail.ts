import crypto from 'crypto'
import { database } from '@database'
import { sendEmail } from './sendEmail'

const TOKEN_LIFETIME_MS = 24 * 60 * 60 * 1000

type VerificationEmail = {
  userId: string
  email: string
  name: string | null
  redirectTo: string
}

// Issues a fresh verification token, invalidating any previous one, and emails the link
export const sendVerificationEmail = async ({ userId, email, name, redirectTo }: VerificationEmail) => {
  const verificationToken = crypto.randomBytes(32).toString('hex')

  await database
    .updateTable('users')
    .set({
      verificationToken,
      verificationTokenExpiresAt: new Date(Date.now() + TOKEN_LIFETIME_MS)
    })
    .where('id', '=', userId)
    .execute()

  const verifyUrl = `${redirectTo}?token=${verificationToken}`

  await sendEmail({
    to: name ? `${name}<${email}>` : email,
    subject: 'Verify Your Email',
    html: `
      <div>
        <h1>Verify Your Email</h1>
        <p>Thanks for signing up. Click the link below to verify your email address:</p>
        <p><a href="${verifyUrl}">Verify Email</a></p>
        <p>This link will expire in 24 hours.</p>
        <p>If you didn't sign up, please ignore this email.</p>
      </div>
    `
  })
}
