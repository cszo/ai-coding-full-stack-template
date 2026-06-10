import { App, Button, Form, Input, Result, Typography } from "antd"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { getApiErrorMessage } from "@/api/errors"
import { LoginService } from "@/client"

type ResetPasswordForm = {
  password: string
}

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { message } = App.useApp()
  const token = searchParams.get("token")

  if (!token) {
    return (
      <Result
        status="warning"
        title="Missing reset token"
        extra={<Link to="/recover-password">Request a new link</Link>}
      />
    )
  }

  const onFinish = async (values: ResetPasswordForm) => {
    try {
      await LoginService.resetPassword({
        requestBody: {
          token,
          new_password: values.password,
        },
      })
      message.success("Password updated. Please sign in.")
      navigate("/login")
    } catch (error) {
      message.error(getApiErrorMessage(error))
    }
  }

  return (
    <>
      <Typography.Title className="auth-title" level={1}>
        Reset password
      </Typography.Title>
      <p className="auth-subtitle">Choose a new password for your account.</p>
      <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
        <Form.Item
          name="password"
          label="New password"
          rules={[{ required: true, min: 8 }]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block>
          Reset password
        </Button>
      </Form>
    </>
  )
}
