import { ApiError, OpenAPI } from "@/client"
import { clearAccessToken, getAccessToken } from "./auth"

let configured = false

export function configureApiClient(): void {
  if (configured) {
    return
  }

  OpenAPI.BASE = import.meta.env.VITE_API_URL
  OpenAPI.TOKEN = async () => getAccessToken()
  OpenAPI.interceptors.response.use((response) => {
    if ([401, 403].includes(response.status)) {
      clearAccessToken()
      if (!window.location.pathname.startsWith("/login")) {
        window.location.assign("/login")
      }
    }
    return response
  })

  configured = true
}

export function isAuthError(error: unknown): boolean {
  return error instanceof ApiError && [401, 403].includes(error.status)
}
