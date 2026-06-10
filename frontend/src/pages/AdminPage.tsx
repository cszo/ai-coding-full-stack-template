import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons"
import type { TableProps } from "antd"
import {
  App,
  Button,
  Card,
  Form,
  Input,
  Modal,
  Popconfirm,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
} from "antd"
import { useState } from "react"
import { Navigate } from "react-router-dom"
import { getApiErrorMessage } from "@/api/errors"
import type { UserCreate, UserPublic, UserUpdate } from "@/client"
import { UsersService } from "@/client"
import { useCurrentUser } from "@/features/auth/hooks"
import { useUsers } from "@/features/users/hooks"

type UserFormValues = {
  email: string
  full_name?: string | null
  password?: string | null
  is_active: boolean
  is_superuser: boolean
}

export default function AdminPage() {
  const { user: currentUser } = useCurrentUser()
  const { message } = App.useApp()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserPublic | null>(null)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm<UserFormValues>()
  const { users, total, isLoading, mutate } = useUsers(
    page,
    pageSize,
    Boolean(currentUser?.is_superuser),
  )

  if (currentUser && !currentUser.is_superuser) {
    return <Navigate to="/" replace />
  }

  const openCreateModal = () => {
    setEditingUser(null)
    form.setFieldsValue({
      email: "",
      full_name: "",
      password: "",
      is_active: true,
      is_superuser: false,
    })
    setModalOpen(true)
  }

  const openEditModal = (user: UserPublic) => {
    setEditingUser(user)
    form.setFieldsValue({
      email: user.email,
      full_name: user.full_name || "",
      password: "",
      is_active: Boolean(user.is_active),
      is_superuser: Boolean(user.is_superuser),
    })
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingUser(null)
    form.resetFields()
  }

  const onSubmit = async (values: UserFormValues) => {
    setSaving(true)
    try {
      if (editingUser) {
        const requestBody: UserUpdate = {
          email: values.email,
          full_name: values.full_name || null,
          is_active: values.is_active,
          is_superuser: values.is_superuser,
          ...(values.password ? { password: values.password } : {}),
        }
        await UsersService.updateUser({
          userId: editingUser.id,
          requestBody,
        })
        message.success("User updated.")
      } else {
        const requestBody: UserCreate = {
          email: values.email,
          full_name: values.full_name || null,
          password: values.password || "",
          is_active: values.is_active,
          is_superuser: values.is_superuser,
        }
        await UsersService.createUser({ requestBody })
        message.success("User created.")
      }
      closeModal()
      await mutate()
    } catch (error) {
      message.error(getApiErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async (user: UserPublic) => {
    try {
      await UsersService.deleteUser({ userId: user.id })
      message.success("User deleted.")
      await mutate()
    } catch (error) {
      message.error(getApiErrorMessage(error))
    }
  }

  const columns: TableProps<UserPublic>["columns"] = [
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (email: string) => (
        <Typography.Text strong>{email}</Typography.Text>
      ),
    },
    {
      title: "Name",
      dataIndex: "full_name",
      key: "full_name",
      render: (value?: string | null) => value || "-",
    },
    {
      title: "Status",
      key: "status",
      render: (_, user) => (
        <Space>
          <Tag color={user.is_active ? "green" : "default"}>
            {user.is_active ? "Active" : "Inactive"}
          </Tag>
          {user.is_superuser && <Tag color="blue">Admin</Tag>}
        </Space>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 160,
      render: (_, user) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEditModal(user)} />
          <Popconfirm
            title="Delete user"
            description="This action cannot be undone."
            okText="Delete"
            okButtonProps={{ danger: true }}
            disabled={user.id === currentUser?.id}
            onConfirm={() => onDelete(user)}
          >
            <Button
              danger
              disabled={user.id === currentUser?.id}
              icon={<DeleteOutlined />}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div className="app-page">
      <div className="app-page-header">
        <div>
          <Typography.Title className="app-page-title" level={1}>
            Admin
          </Typography.Title>
          <p className="app-page-description">
            Manage users and administrative access.
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}
        >
          New user
        </Button>
      </div>

      <Card>
        <Table
          rowKey="id"
          loading={isLoading}
          columns={columns}
          dataSource={users}
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            onChange: (nextPage, nextPageSize) => {
              setPage(nextPage)
              setPageSize(nextPageSize)
            },
          }}
        />
      </Card>

      <Modal
        title={editingUser ? "Edit user" : "New user"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={saving}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={onSubmit}>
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
          <Form.Item
            name="password"
            label={editingUser ? "New password" : "Password"}
            rules={editingUser ? [{ min: 8 }] : [{ required: true, min: 8 }]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Form.Item
            name="is_active"
            label="Active"
            valuePropName="checked"
            initialValue
          >
            <Switch />
          </Form.Item>
          <Form.Item
            name="is_superuser"
            label="Superuser"
            valuePropName="checked"
            initialValue={false}
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
