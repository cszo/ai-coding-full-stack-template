import {
  AppstoreOutlined,
  DatabaseOutlined,
  LogoutOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons"
import type { MenuProps } from "antd"
import { Avatar, Dropdown, Layout, Menu, Space, Typography } from "antd"
import { Outlet, useLocation, useNavigate } from "react-router-dom"
import { clearAccessToken } from "@/app/auth"
import { useCurrentUser } from "@/features/auth/hooks"

const { Header, Content, Sider } = Layout

export default function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useCurrentUser()

  const menuItems: MenuProps["items"] = [
    { key: "/", icon: <AppstoreOutlined />, label: "Dashboard" },
    { key: "/items", icon: <DatabaseOutlined />, label: "Items" },
    { key: "/settings", icon: <SettingOutlined />, label: "Settings" },
    ...(user?.is_superuser
      ? [{ key: "/admin", icon: <TeamOutlined />, label: "Admin" }]
      : []),
  ]

  const userMenuItems: MenuProps["items"] = [
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: "Settings",
      onClick: () => navigate("/settings"),
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Sign out",
      onClick: () => {
        clearAccessToken()
        navigate("/login", { replace: true })
      },
    },
  ]

  const selectedKey =
    location.pathname === "/" ? "/" : `/${location.pathname.split("/")[1]}`

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider breakpoint="lg" collapsedWidth="0" width={232}>
        <div className="layout-logo">
          <span className="layout-logo-mark">F</span>
          <span>Full Stack Admin</span>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header className="layout-header">
          <Typography.Text strong>Management Console</Typography.Text>
          <Dropdown menu={{ items: userMenuItems }} trigger={["click"]}>
            <Space style={{ cursor: "pointer" }}>
              <Avatar icon={<UserOutlined />} />
              <span>{user?.full_name || user?.email}</span>
            </Space>
          </Dropdown>
        </Header>
        <Content className="layout-content">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
