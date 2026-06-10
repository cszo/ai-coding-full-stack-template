import type { ApiError } from "@/client"

export function getApiErrorMessage(error: unknown): string {
  const body = (error as Partial<ApiError>).body as
    | { detail?: unknown }
    | undefined

  if (Array.isArray(body?.detail) && body.detail.length > 0) {
    const first = body.detail[0] as { msg?: string }
    return first.msg || "Request validation failed."
  }

  if (typeof body?.detail === "string") {
    return body.detail
  }

  if (error instanceof Error) {
    return error.message
  }

  return "Something went wrong."
}
