import useSWR from "swr"
import { UsersService } from "@/client"

export function useUsers(page: number, pageSize: number, enabled = true) {
  const skip = (page - 1) * pageSize
  const { data, error, isLoading, mutate } = useSWR(
    enabled ? (["users", page, pageSize] as const) : null,
    () => UsersService.readUsers({ skip, limit: pageSize }),
  )

  return {
    error,
    isLoading,
    mutate,
    total: data?.count ?? 0,
    users: data?.data ?? [],
  }
}
