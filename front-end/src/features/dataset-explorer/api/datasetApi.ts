import { bunoraApi } from "@/store/api"
import type {
  DatasetOverviewResponse,
  DatasetSamplesParams,
  DatasetSamplesResponse,
} from "../types"

export const datasetApi = bunoraApi.injectEndpoints({
  endpoints: (builder) => ({
    getDatasetOverview: builder.query<DatasetOverviewResponse, number | void>({
      query: (topOriginsLimit = 8) => ({
        url: "/dataset",
        params: { top_origins_limit: topOriginsLimit },
      }),
      providesTags: ["Dataset"],
    }),
    getDatasetSamples: builder.query<DatasetSamplesResponse, DatasetSamplesParams>({
      query: (params) => ({
        url: "/dataset/samples",
        params: {
          limit: params.limit ?? 10,
          offset: params.offset ?? 0,
          species: params.species || undefined,
          country: params.country || undefined,
          processing_method: params.processing_method || undefined,
        },
      }),
      providesTags: ["Dataset"],
    }),
  }),
})

export const { useGetDatasetOverviewQuery, useGetDatasetSamplesQuery } = datasetApi
