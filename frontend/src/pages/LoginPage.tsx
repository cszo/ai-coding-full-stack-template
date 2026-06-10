import { LockOutlined, MailOutlined } from "@ant-design/icons"
import { App, Button, Form, Input, Typography } from "antd"
import { Link, useNavigate } from "react-router-dom"
import { getApiErrorMessage } from "@/api/errors"
import { setAccessToken } from "@/app/auth"
import { LoginService } from "@/client"

type LoginForm = {
  email: string
  password: string
}

export default function LoginPage() {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const [form] = Form.useForm<LoginForm>()

  const onFinish = async (values: LoginForm) => {
    try {
      const token = await LoginService.loginAccessToken({
        formData: {
          username: values.email,
          password: values.password,
        },
      })
      setAccessToken(token.access_token)
      message.success("Signed in successfully.")
      navigate("/", { replace: true })
    } catch (error) {
      message.error(getApiErrorMessage(error))
    }
  }

  return (
    <>
      <Typography.Title className="auth-title" level={1}>
        Sign in
      </Typography.Title>
      <p className="auth-subtitle">Access the management console.</p>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
      >
        <Form.Item
          name="email"
          label="Email"
          rules={[{ required: true, type: "email" }]}
        >
          <Input prefix={<MailOutlined />} autoComplete="email" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true }]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            autoComplete="current-password"
          />
        </Form.Item>
        <Button type="primary" htmlType="submit" block>
          Sign in
        </Button>
      </Form>
      <Typography.Paragraph style={{ marginTop: 16, marginBottom: 0 }}>
        <Link to="/recover-password">Forgot password?</Link>
        <span> · </span>
        <Link to="/signup">Create account</Link>
      </Typography.Paragraph>
    </>
  )
}
