import useSWR from "swr"
import { isAuthenticated } from "@/app/auth"
import { UsersService } from "@/client"

export function useCurrentUser() {
  const { data, error, isLoading, mutate } = useSWR(
    isAuthenticated() ? "current-user" : null,
    () => UsersService.readUserMe(),
  )

  return {
    error,
    isLoading,
    mutate,
    user: data,
  }
}
