import {
  App,
  Button,
  Card,
  Form,
  Input,
  Popconfirm,
  Tabs,
  Typography,
} from "antd"
import { useNavigate } from "react-router-dom"
import { getApiErrorMessage } from "@/api/errors"
import { clearAccessToken } from "@/app/auth"
import { UsersService } from "@/client"
import { useCurrentUser } from "@/features/auth/hooks"

type ProfileFormValues = {
  email: string
  full_name?: string | null
}

type PasswordFormValues = {
  current_password: string
  new_password: string
}

export default function SettingsPage() {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const { user, mutate } = useCurrentUser()

  const updateProfile = async (values: ProfileFormValues) => {
    try {
      await UsersService.updateUserMe({
        requestBody: {
          email: values.email,
          full_name: values.full_name || null,
        },
      })
      message.success("Profile updated.")
      await mutate()
    } catch (error) {
      message.error(getApiErrorMessage(error))
    }
  }

  const updatePassword = async (values: PasswordFormValues) => {
    try {
      await UsersService.updatePasswordMe({ requestBody: values })
      message.success("Password updated.")
    } catch (error) {
      message.error(getApiErrorMessage(error))
    }
  }

  const deleteAccount = async () => {
    try {
      await UsersService.deleteUserMe()
      clearAccessToken()
      message.success("Account deleted.")
      navigate("/login", { replace: true })
    } catch (error) {
      message.error(getApiErrorMessage(error))
    }
  }

  return (
    <div className="app-page">
      <div>
        <Typography.Title className="app-page-title" level={1}>
          Settings
        </Typography.Title>
        <p className="app-page-description">Manage your account preferences.</p>
      </div>

      <Card>
        <Tabs
          items={[
            {
              key: "profile",
              label: "Profile",
              children: (
                <Form
                  layout="vertical"
                  initialValues={{
                    email: user?.email,
                    full_name: user?.full_name,
                  }}
                  onFinish={updateProfile}
                  requiredMark={false}
                  style={{ maxWidth: 520 }}
                >
                  <Form.Item
                    name="email"
                    label="Email"
                    rules={[{ required: true, type: "email" }]}
                  >
                    <Input />
                  </Form.Item>
                  <Form.Item name="full_name" label="Full name">
                    <Input />
                  </Form.Item>
                  <Button type="primary" htmlType="submit">
                    Save profile
                  </Button>
                </Form>
              ),
            },
            {
              key: "password",
              label: "Password",
              children: (
                <Form
                  layout="vertical"
                  onFinish={updatePassword}
                  requiredMark={false}
                  style={{ maxWidth: 520 }}
                >
                  <Form.Item
                    name="current_password"
                    label="Current password"
                    rules={[{ required: true, min: 8 }]}
                  >
                    <Input.Password autoComplete="current-password" />
                  </Form.Item>
                  <Form.Item
                    name="new_password"
                    label="New password"
                    rules={[{ required: true, min: 8 }]}
                  >
                    <Input.Password autoComplete="new-password" />
                  </Form.Item>
                  <Button type="primary" htmlType="submit">
                    Change password
                  </Button>
                </Form>
              ),
            },
            {
              key: "danger",
              label: "Danger zone",
              children: (
                <div style={{ maxWidth: 640 }}>
                  <Typography.Title level={4}>Delete account</Typography.Title>
                  <Typography.Paragraph type="secondary">
                    This permanently deletes your account and owned items.
                  </Typography.Paragraph>
                  <Popconfirm
                    title="Delete your account"
                    description="This action cannot be undone."
                    okText="Delete"
                    okButtonProps={{ danger: true }}
                    onConfirm={deleteAccount}
                  >
                    <Button danger>Delete account</Button>
                  </Popconfirm>
                </div>
              ),
            },
          ]}
        />
      </Card>
    </div>
  )
}
