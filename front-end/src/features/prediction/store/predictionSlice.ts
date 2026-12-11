import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { PredictRequest, PredictResponse } from "../types"

interface PredictionState {
  latestResult: PredictResponse | null
  lastInput: PredictRequest | null
  selectedPresetId: string | null
}

const initialState: PredictionState = {
  latestResult: null,
  lastInput: null,
  selectedPresetId: null,
}

const predictionSlice = createSlice({
  name: "prediction",
  initialState,
  reducers: {
    setPredictionResult: (
      state,
      action: PayloadAction<{ result: PredictResponse; input: PredictRequest }>
    ) => {
      state.latestResult = action.payload.result
      state.lastInput = action.payload.input
    },
    setLastInput: (state, action: PayloadAction<PredictRequest>) => {
      state.lastInput = action.payload
    },
    setSelectedPresetId: (state, action: PayloadAction<string | null>) => {
      state.selectedPresetId = action.payload
    },
    clearPredictionResult: (state) => {
      state.latestResult = null
    },
  },
})

export const {
  setPredictionResult,
  setLastInput,
  setSelectedPresetId,
  clearPredictionResult,
} = predictionSlice.actions

export default predictionSlice.reducer
