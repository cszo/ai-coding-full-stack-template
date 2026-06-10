import { Card } from "antd"
import { Outlet } from "react-router-dom"

export default function AuthLayout() {
  return (
    <main className="auth-shell">
      <Card className="auth-card" variant="borderless">
        <Outlet />
      </Card>
    </main>
  )
}
