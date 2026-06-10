import { Result, Spin } from "antd"
import { Navigate, Outlet } from "react-router-dom"
import { useCurrentUser } from "@/features/auth/hooks"
import { isAuthenticated } from "./auth"

export default function ProtectedRoute() {
  const { error, isLoading } = useCurrentUser()

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }

  if (isLoading) {
    return (
      <div
        style={{ display: "grid", minHeight: "100vh", placeItems: "center" }}
      >
        <Spin size="large" />
      </div>
    )
  }

  if (error) {
    return (
      <Result
        status="warning"
        title="Session unavailable"
        subTitle="Please sign in again to continue."
        extra={<Navigate to="/login" replace />}
      />
    )
  }

  return <Outlet />
}
