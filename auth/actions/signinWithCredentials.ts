'use server'
import bcrypt from 'bcrypt'
import { sql } from 'kysely'
import { database } from '@database'
import { signIn } from '../auth'
import { CredentialsSignin } from 'next-auth'

type SigninResult = { success?: true; error?: string; unverified?: boolean }

// Signin fails for unverified accounts, but only tell the user that once they've
// proved the account is theirs by getting the password right
const isUnverified = async (username: string, password: string) => {
  const user = await database
    .selectFrom('users')
    .select(['password', 'emailVerifiedAt'])
    .where(sql<string>`lower(email)`, '=', username.trim().toLowerCase())
    .executeTakeFirst()

  if (!user?.password || user.emailVerifiedAt) return false

  return bcrypt.compare(password, user.password)
}

export const signinWithCredentials = async (username: string, password: string): Promise<SigninResult> => {
  try {
    await signIn('credentials', {
      redirect: false,
      username,
      password,
    })
    return { success: true }
  } catch (e) {
    if (e instanceof CredentialsSignin) {
      if (await isUnverified(username, password))
        return { error: 'Please verify your email address before signing in', unverified: true }

      return { error: 'Invalid user or password' }
    }

    throw e
  }
}
