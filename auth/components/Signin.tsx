'use client'
import { Alert, Button, Form, Input, Space } from 'antd'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ReactNode, useState } from 'react'
import { AuthCard } from './AuthCard'
import { emailRules, passwordRules } from './formRules'
import { signinWithCredentials } from '../actions/signinWithCredentials'

type SigninProps = {
  // Extra content shown under the error when the email or password is wrong
  invalidCredentialsNote?: ReactNode
}

export const Signin = ({ invalidCredentialsNote }: SigninProps) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [unverified, setUnverified] = useState(false)
  const [invalidCredentials, setInvalidCredentials] = useState(false)
  const [form] = Form.useForm()

  const redirectPath = useSearchParams().get('redirect')
  const signupHref = redirectPath ? `/auth/signup?redirect=${encodeURIComponent(redirectPath)}` : '/auth/signup'

  const login = async (credentials: { email: string; password: string }) => {
    setLoading(true)
    setError(null)
    setUnverified(false)
    setInvalidCredentials(false)
    try {
      const response = await signinWithCredentials(credentials.email, credentials.password)
      if (!response.error) {
        // Success!
        window.location.href = redirectPath || '/'
      } else {
        console.error(response.error)
        setError(response.error)
        setUnverified(Boolean(response.unverified))
        setInvalidCredentials(!response.unverified)
        setLoading(false)
      }
    } catch (error) {
      console.error(error)
      setError('Something went wrong signing in, please try again')
      setLoading(false)
    }
  }

  return (
    <AuthCard title="Sign In">
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {error && (
          <Alert
            message={error}
            description={invalidCredentials ? invalidCredentialsNote : undefined}
            type="error"
            action={
              unverified ? (
                <Link href="/auth/verify-email">
                  <Button size="small" type="primary">
                    Resend link
                  </Button>
                </Link>
              ) : undefined
            }
          />
        )}
        <Form
          form={form}
          labelCol={{ xs: { span: 24 }, sm: { span: 6 } }}
          wrapperCol={{ xs: { span: 24 }, sm: { span: 18 } }}
          onFinish={login}
        >
          <Form.Item label="Email" name="email" rules={emailRules}>
            <Input type="email" />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={passwordRules}
            extra={
              <Link href="/auth/forgot-password" passHref>
                Reset Password
              </Link>
            }
          >
            <Input.Password />
          </Form.Item>

          <Form.Item wrapperCol={{ xs: { span: 24 }, sm: { offset: 6, span: 18 } }}>
            <Button type="primary" htmlType="submit" loading={loading} block>
              Sign In
            </Button>
          </Form.Item>
        </Form>

        <Space direction="vertical" size="small" style={{ width: '100%', textAlign: 'center' }}>
          <span>Don&apos;t have an account?</span>
          <Link href={signupHref} passHref>
            <Button block>Sign Up</Button>
          </Link>
        </Space>
      </Space>
    </AuthCard>
  )
}
