import { bunoraApi } from "@/store/api"
import type { ModelsOverviewResponse } from "../types"

export const modelsApi = bunoraApi.injectEndpoints({
  endpoints: (builder) => ({
    getModelsOverview: builder.query<ModelsOverviewResponse, void>({
      query: () => "/models",
      providesTags: ["Models"],
    }),
  }),
})

export const { useGetModelsOverviewQuery } = modelsApi
