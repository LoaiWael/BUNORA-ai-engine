import { bunoraApi } from "@/store/api"
import type {
  PredictOptionsResponse,
  PredictRequest,
  PredictResponse,
  PredictStatsResponse,
} from "../types"

export const predictionApi = bunoraApi.injectEndpoints({
  endpoints: (builder) => ({
    getPredictOptions: builder.query<PredictOptionsResponse, void>({
      query: () => "/predict/options",
    }),
    getPredictStats: builder.query<PredictStatsResponse, void>({
      query: () => "/predict/stats",
      providesTags: ["PredictionStats"],
    }),
    predictQuality: builder.mutation<PredictResponse, PredictRequest>({
      query: (body) => ({
        url: "/predict",
        method: "POST",
        body,
      }),
      invalidatesTags: ["PredictionStats"],
    }),
  }),
})

export const {
  useGetPredictOptionsQuery,
  useGetPredictStatsQuery,
  usePredictQualityMutation,
} = predictionApi
