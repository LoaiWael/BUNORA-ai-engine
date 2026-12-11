import { configureStore } from "@reduxjs/toolkit"
import { bunoraApi } from "./api"
import predictionReducer from "@/features/prediction/store/predictionSlice"

export const store = configureStore({
  reducer: {
    [bunoraApi.reducerPath]: bunoraApi.reducer,
    prediction: predictionReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(bunoraApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
