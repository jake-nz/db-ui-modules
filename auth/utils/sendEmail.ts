import { Resend } from 'resend'

let client: Resend | null = null

const getClient = () => {
  if (client) return client
  const resendKey = process.env.RESEND_API_KEY
  if (!resendKey) throw new Error('RESEND_API_KEY not set')
  client = new Resend(resendKey)
  return client
}

export const sendEmail = async ({ to, subject, html }: { to: string; subject: string; html: string }) => {
  const emailFrom = process.env.EMAIL_FROM
  if (!emailFrom) throw new Error('EMAIL_FROM not set')

  await getClient().emails.send({ from: emailFrom, to, subject, html })
}
