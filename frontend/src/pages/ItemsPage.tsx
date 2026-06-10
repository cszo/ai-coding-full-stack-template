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
  Table,
  Typography,
} from "antd"
import { useState } from "react"
import { getApiErrorMessage } from "@/api/errors"
import type { ItemCreate, ItemPublic, ItemUpdate } from "@/client"
import { ItemsService } from "@/client"
import { useItems } from "@/features/items/hooks"

type ItemFormValues = ItemCreate

export default function ItemsPage() {
  const { message } = App.useApp()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<ItemPublic | null>(null)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm<ItemFormValues>()
  const { items, total, isLoading, mutate } = useItems(page, pageSize)

  const openCreateModal = () => {
    setEditingItem(null)
    form.resetFields()
    setModalOpen(true)
  }

  const openEditModal = (item: ItemPublic) => {
    setEditingItem(item)
    form.setFieldsValue({
      title: item.title,
      description: item.description || undefined,
    })
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingItem(null)
    form.resetFields()
  }

  const onSubmit = async (values: ItemFormValues) => {
    setSaving(true)
    try {
      if (editingItem) {
        const requestBody: ItemUpdate = values
        await ItemsService.updateItem({
          id: editingItem.id,
          requestBody,
        })
        message.success("Item updated.")
      } else {
        await ItemsService.createItem({ requestBody: values })
        message.success("Item created.")
      }
      closeModal()
      await mutate()
    } catch (error) {
      message.error(getApiErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const onDelete = async (item: ItemPublic) => {
    try {
      await ItemsService.deleteItem({ id: item.id })
      message.success("Item deleted.")
      await mutate()
    } catch (error) {
      message.error(getApiErrorMessage(error))
    }
  }

  const columns: TableProps<ItemPublic>["columns"] = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      render: (title: string) => (
        <Typography.Text strong>{title}</Typography.Text>
      ),
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      render: (value?: string | null) => value || "-",
    },
    {
      title: "Created",
      dataIndex: "created_at",
      key: "created_at",
      render: (value?: string | null) =>
        value ? new Date(value).toLocaleString() : "-",
    },
    {
      title: "Actions",
      key: "actions",
      width: 160,
      render: (_, item) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEditModal(item)} />
          <Popconfirm
            title="Delete item"
            description="This action cannot be undone."
            okText="Delete"
            okButtonProps={{ danger: true }}
            onConfirm={() => onDelete(item)}
          >
            <Button danger icon={<DeleteOutlined />} />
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
            Items
          </Typography.Title>
          <p className="app-page-description">
            Manage the sample resource included with the template.
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}
        >
          New item
        </Button>
      </div>

      <Card>
        <Table
          rowKey="id"
          loading={isLoading}
          columns={columns}
          dataSource={items}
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
        title={editingItem ? "Edit item" : "New item"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={saving}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={onSubmit}>
          <Form.Item
            name="title"
            label="Title"
            rules={[{ required: true, min: 1 }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
