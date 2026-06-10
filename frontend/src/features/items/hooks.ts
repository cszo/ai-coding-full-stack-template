import useSWR from "swr"
import { ItemsService } from "@/client"

export function useItems(page: number, pageSize: number) {
  const skip = (page - 1) * pageSize
  const { data, error, isLoading, mutate } = useSWR(
    ["items", page, pageSize] as const,
    () => ItemsService.readItems({ skip, limit: pageSize }),
  )

  return {
    error,
    isLoading,
    items: data?.data ?? [],
    mutate,
    total: data?.count ?? 0,
  }
}
