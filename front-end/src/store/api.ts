import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"
import { env } from "@/lib/env"

export const bunoraApi = createApi({
  reducerPath: "bunoraApi",
  baseQuery: fetchBaseQuery({
    baseUrl: env.API_BASE_URL,
  }),
  tagTypes: ["Models", "Dataset", "PredictionStats"],
  endpoints: () => ({}),
})
