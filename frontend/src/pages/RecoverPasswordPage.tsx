import { App, Button, Form, Input, Typography } from "antd"
import { Link } from "react-router-dom"
import { getApiErrorMessage } from "@/api/errors"
import { LoginService } from "@/client"

type RecoverPasswordForm = {
  email: string
}

export default function RecoverPasswordPage() {
  const { message } = App.useApp()

  const onFinish = async (values: RecoverPasswordForm) => {
    try {
      await LoginService.recoverPassword({ email: values.email })
      message.success("Password recovery email sent.")
    } catch (error) {
      message.error(getApiErrorMessage(error))
    }
  }

  return (
    <>
      <Typography.Title className="auth-title" level={1}>
        Recover password
      </Typography.Title>
      <p className="auth-subtitle">Enter your email to receive a reset link.</p>
      <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
        <Form.Item
          name="email"
          label="Email"
          rules={[{ required: true, type: "email" }]}
        >
          <Input autoComplete="email" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block>
          Send recovery email
        </Button>
      </Form>
      <Typography.Paragraph style={{ marginTop: 16, marginBottom: 0 }}>
        <Link to="/login">Back to sign in</Link>
      </Typography.Paragraph>
    </>
  )
}
