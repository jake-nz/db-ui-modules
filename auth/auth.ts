import { getUser } from '@/services/auth/getUser'
import NextAuth, { AuthError } from 'next-auth'
import { JWT } from 'next-auth/jwt'
import CredentialsProvider from 'next-auth/providers/credentials'

export const authorize = async (credentials: { username?: unknown; password?: unknown }) => {
  try {
    const { username, password } = credentials
    if (typeof username !== 'string' || typeof password !== 'string') throw new AuthError('Invalid credentials')

    return await getUser({ username, password })
  } catch (e) {
    if (e instanceof AuthError) return null
    throw e
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  useSecureCookies: process.env.NODE_ENV === "development" ? false : true,
  cookies: {
    sessionToken: {
      /* name:
        process.env.NODE_ENV === "development"
          ? "next-auth.session-token"
          : "__Secure-next-auth.session-token", */
      options: {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === "development" ? "lax" : "none",
        path: "/",
        secure: process.env.NODE_ENV === "development" ? false : true,
        domain:
          process.env.NODE_ENV === "development"
            ? undefined
            : process.env.NEXTAUTH_FQDN,
      },
    },
  },
  providers: [CredentialsProvider({ authorize })],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) token.roles = user.roles
      return token
    },
    session: async ({ session, token }) => {
      return {
        ...session,
        user: { ...session.user, roles: token.roles, id: token.sub },
      }
    },
  },
})

// We need to import JWT so we can extend the interface, This line helps it not look like an unused import
type KeepImport = JWT
