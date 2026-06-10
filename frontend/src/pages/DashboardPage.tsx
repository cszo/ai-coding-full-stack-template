import { DatabaseOutlined, TeamOutlined, UserOutlined } from "@ant-design/icons"
import { Card, Col, Row, Statistic, Typography } from "antd"
import { useCurrentUser } from "@/features/auth/hooks"
import { useItems } from "@/features/items/hooks"
import { useUsers } from "@/features/users/hooks"

export default function DashboardPage() {
  const { user } = useCurrentUser()
  const { total: itemTotal, isLoading: itemsLoading } = useItems(1, 1)
  const { total: userTotal, isLoading: usersLoading } = useUsers(
    1,
    1,
    Boolean(user?.is_superuser),
  )

  return (
    <div className="app-page">
      <div>
        <Typography.Title className="app-page-title" level={1}>
          Dashboard
        </Typography.Title>
        <p className="app-page-description">
          Overview for the current FastAPI template workspace.
        </p>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card>
            <Statistic
              title="Current account"
              value={user?.is_superuser ? "Admin" : "User"}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic
              loading={itemsLoading}
              title="Items"
              value={itemTotal}
              prefix={<DatabaseOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic
              loading={usersLoading}
              title="Users"
              value={user?.is_superuser ? userTotal : "Admin only"}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
