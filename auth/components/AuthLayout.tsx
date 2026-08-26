import { Space } from 'antd'

type AuthLayoutProps = {
  children: React.ReactNode
  /** Page background, so apps can match their own theme */
  background?: string
}

export const AuthLayout = ({ children, background = '#fafafa' }: AuthLayoutProps) => (
  <Space
    direction="vertical"
    size="large"
    style={{
      width: '100%',
      minHeight: '100vh',
      alignItems: 'center',
      justifyContent: 'center',
      background,
      padding: '16px 0',
    }}
  >
    {children}
  </Space>
)
