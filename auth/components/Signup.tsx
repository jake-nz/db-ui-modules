'use client'
import { Alert, Button, Form, Input, Space } from 'antd'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { AuthCard } from './AuthCard'
import { confirmPasswordRules, emailRules, nameRules, passwordRules } from './formRules'
import { signup } from '../actions/signup'
import { getURL } from '@/modules/utils/getURL'

type SignupFields = {
  firstName: string
  lastName: string
  email: string
  password: string
}

export const Signup = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const redirectPath = useSearchParams().get('redirect')
  const signinHref = redirectPath ? `/auth/signin?redirect=${encodeURIComponent(redirectPath)}` : '/auth/signin'

  const register = async (fields: SignupFields) => {
    setLoading(true)
    setError(null)
    try {
      const response = await signup({
        ...fields,
        redirectTo: getURL() + 'auth/verify-email',
      })

      if (response.error) setError(response.error)
      else setSentTo(fields.email)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (sentTo)
    return (
      <AuthCard title="Check Your Inbox">
        <Alert
          message="Almost there"
          description={
            <>
              We&apos;ve sent a verification link to <strong>{sentTo}</strong>. Click it to activate your account, then{' '}
              <Link href={signinHref}>sign in</Link>.
            </>
          }
          type="success"
        />
      </AuthCard>
    )

  return (
    <AuthCard title="Sign Up">
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {error && <Alert message={error} type="error" />}
        <Form
          labelCol={{ xs: { span: 24 }, sm: { span: 8 } }}
          wrapperCol={{ xs: { span: 24 }, sm: { span: 16 } }}
          onFinish={register}
        >
          <Form.Item label="First Name" name="firstName" rules={nameRules}>
            <Input />
          </Form.Item>

          <Form.Item label="Last Name" name="lastName" rules={nameRules}>
            <Input />
          </Form.Item>

          <Form.Item label="Email" name="email" rules={emailRules}>
            <Input type="email" />
          </Form.Item>

          <Form.Item label="Password" name="password" rules={passwordRules}>
            <Input.Password />
          </Form.Item>

          <Form.Item
            label="Confirm Password"
            name="confirmPassword"
            dependencies={['password']}
            rules={confirmPasswordRules}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item wrapperCol={{ xs: { span: 24 }, sm: { offset: 8, span: 16 } }}>
            <Button type="primary" htmlType="submit" loading={loading} block>
              Sign Up
            </Button>
          </Form.Item>
        </Form>

        <Space direction="vertical" size="small" style={{ width: '100%', textAlign: 'center' }}>
          <span>Already have an account?</span>
          <Link href={signinHref} passHref>
            <Button block>Sign In</Button>
          </Link>
        </Space>
      </Space>
    </AuthCard>
  )
}
