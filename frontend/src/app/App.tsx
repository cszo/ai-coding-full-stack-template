import { App as AntApp, ConfigProvider } from "antd"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { SWRConfig } from "swr"
import AppLayout from "@/layouts/AppLayout"
import AuthLayout from "@/layouts/AuthLayout"
import AdminPage from "@/pages/AdminPage"
import DashboardPage from "@/pages/DashboardPage"
import ItemsPage from "@/pages/ItemsPage"
import LoginPage from "@/pages/LoginPage"
import NotFoundPage from "@/pages/NotFoundPage"
import RecoverPasswordPage from "@/pages/RecoverPasswordPage"
import ResetPasswordPage from "@/pages/ResetPasswordPage"
import SettingsPage from "@/pages/SettingsPage"
import SignupPage from "@/pages/SignupPage"
import { clearAccessToken, isAuthenticated } from "./auth"
import { configureApiClient, isAuthError } from "./configureApiClient"
import ProtectedRoute from "./ProtectedRoute"

configureApiClient()

export default function RootApp() {
  return (
    <ConfigProvider
      theme={{
        token: {
          borderRadius: 6,
          colorPrimary: "#1677ff",
          fontFamily:
            'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
        components: {
          Layout: {
            bodyBg: "#f5f7fb",
            headerBg: "#ffffff",
            siderBg: "#111827",
          },
        },
      }}
    >
      <AntApp>
        <SWRConfig
          value={{
            revalidateOnFocus: false,
            shouldRetryOnError: false,
            onError: (error) => {
              if (isAuthError(error)) {
                clearAccessToken()
              }
            },
          }}
        >
          <BrowserRouter>
            <Routes>
              <Route element={<AuthLayout />}>
                <Route
                  path="/login"
                  element={
                    isAuthenticated() ? (
                      <Navigate to="/" replace />
                    ) : (
                      <LoginPage />
                    )
                  }
                />
                <Route path="/signup" element={<SignupPage />} />
                <Route
                  path="/recover-password"
                  element={<RecoverPasswordPage />}
                />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route index element={<DashboardPage />} />
                  <Route path="/items" element={<ItemsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </SWRConfig>
      </AntApp>
    </ConfigProvider>
  )
}
