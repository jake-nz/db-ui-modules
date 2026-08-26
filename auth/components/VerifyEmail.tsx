'use client'
import { Alert, Button, Form, Input, Skeleton, Space } from 'antd'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { AuthCard } from './AuthCard'
import { emailRules } from './formRules'
import { verifyEmail } from '../actions/verifyEmail'
import { resendVerification } from '../actions/resendVerification'
import { getURL } from '@/modules/utils/getURL'

type Status = 'verifying' | 'verified' | 'failed' | 'resend'

export const VerifyEmail = () => {
  const [status, setStatus] = useState<Status>('verifying')
  const [error, setError] = useState<string | null>(null)
  const token = useSearchParams().get('token')

  useEffect(() => {
    // Arriving without a token means the user came here to ask for a new one
    if (!token) {
      setStatus('resend')
      return
    }

    const tryVerify = async () => {
      try {
        const response = await verifyEmail(token)
        if (response.error) {
          setError(response.error)
          setStatus('failed')
        } else {
          setStatus('verified')
        }
      } catch (err: any) {
        setError(err.message)
        setStatus('failed')
      }
    }

    tryVerify()
  }, [token])

  return (
    <AuthCard title="Verify Email">
      {status === 'verifying' && <Skeleton active />}

      {status === 'verified' && (
        <Alert
          message="Email verified"
          description={
            <>
              Your email address is confirmed. You can now <Link href="/auth/signin">sign in</Link>.
            </>
          }
          type="success"
        />
      )}

      {(status === 'failed' || status === 'resend') && <ResendVerification error={error} />}
    </AuthCard>
  )
}

const ResendVerification = ({ error }: { error: string | null }) => {
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)

  const resend = async ({ email }: { email: string }) => {
    setLoading(true)
    setSendError(null)
    try {
      await resendVerification({ email, redirectTo: getURL() + 'auth/verify-email' })
      setSent(true)
    } catch (err: any) {
      setSendError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      {error ? (
        <Alert message={error} description="Enter your email to get a new link." type="error" />
      ) : (
        <p>Enter your email address and we&apos;ll send you a new verification link.</p>
      )}
      {sendError && <Alert message={sendError} type="error" />}
      <Form
        labelCol={{ xs: { span: 24 }, sm: { span: 6 } }}
        wrapperCol={{ xs: { span: 24 }, sm: { span: 18 } }}
        onFinish={resend}
      >
        <Form.Item label="Email" name="email" rules={emailRules}>
          <Input type="email" />
        </Form.Item>

        <Form.Item wrapperCol={{ xs: { span: 24 }, sm: { offset: 6, span: 18 } }}>
          <Button type="primary" htmlType="submit" loading={loading} block>
            Send new link
          </Button>
        </Form.Item>
      </Form>
      {sent && <Alert message="Verification link sent. Please check your inbox" type="success" />}
    </Space>
  )
}
