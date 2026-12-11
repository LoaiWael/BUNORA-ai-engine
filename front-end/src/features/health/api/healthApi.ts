import { bunoraApi } from "@/store/api"
import type { HealthResponse } from "../types"

export const healthApi = bunoraApi.injectEndpoints({
  endpoints: (builder) => ({
    getHealth: builder.query<HealthResponse, void>({
      query: () => "/",
    }),
  }),
})

export const { useGetHealthQuery } = healthApi
