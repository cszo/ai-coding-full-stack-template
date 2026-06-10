import { App, Button, Form, Input, Typography } from "antd"
import { Link, useNavigate } from "react-router-dom"
import { getApiErrorMessage } from "@/api/errors"
import { UsersService } from "@/client"

type SignupForm = {
  email: string
  full_name?: string
  password: string
}

export default function SignupPage() {
  const navigate = useNavigate()
  const { message } = App.useApp()

  const onFinish = async (values: SignupForm) => {
    try {
      await UsersService.registerUser({ requestBody: values })
      message.success("Account created. Please sign in.")
      navigate("/login")
    } catch (error) {
      message.error(getApiErrorMessage(error))
    }
  }

  return (
    <>
      <Typography.Title className="auth-title" level={1}>
        Create account
      </Typography.Title>
      <p className="auth-subtitle">Start with a basic user account.</p>
      <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
        <Form.Item name="full_name" label="Full name">
          <Input autoComplete="name" />
        </Form.Item>
        <Form.Item
          name="email"
          label="Email"
          rules={[{ required: true, type: "email" }]}
        >
          <Input autoComplete="email" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, min: 8 }]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block>
          Create account
        </Button>
      </Form>
      <Typography.Paragraph style={{ marginTop: 16, marginBottom: 0 }}>
        Already have an account? <Link to="/login">Sign in</Link>
      </Typography.Paragraph>
    </>
  )
}
