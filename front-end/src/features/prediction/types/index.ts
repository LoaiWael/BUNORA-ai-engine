export interface CoffeePresetMetadataDto {
  species: string
  country_of_origin: string
  variety: string
  processing_method: string
  altitude: number
  moisture: number
  category_one_defects: number
  category_two_defects: number
}

export interface CoffeePresetDto {
  id: string
  name: string
  name_ar: string
  region: string
  description: string
  metadata: CoffeePresetMetadataDto
}

export interface PredictOptionsResponse {
  species: string[]
  countries: string[]
  varieties: string[]
  processing_methods: string[]
  presets: CoffeePresetDto[]
}

export interface PredictRequest {
  species: string
  country_of_origin: string
  variety?: string
  processing_method?: string
  altitude?: number | null
  moisture?: number | null
  category_one_defects?: number
  category_two_defects?: number
}

export interface PredictResponse {
  predicted_total_cup_points: number
  model_name: string
  tier: "Specialty Grade" | "Premium Grade" | "Commercial Grade"
  confidence_margin: number
  expected_range: { min: number; max: number }
  percentile: number | null
  dataset_comparison: {
    overall_avg: number
    delta_vs_overall: number
    origin_avg: number | null
    origin_sample_count: number
    delta_vs_origin: number | null
  }
  breakdown: {
    baseline_score: number
    species_impact: number
    origin_impact: number
    variety_impact: number
    processing_impact: number
    defects_deduction: number
  }
  recommendations: {
    brewing_method: string
    water_temp: string
    grind_note: string
    storage_tip: string
  }
  input: PredictRequest
}

export interface PredictStatsResponse {
  model_name: string
  confidence_margin: number
  sca_thresholds: {
    specialty_min: number
    premium_min: number
    commercial_max: number
  }
  dataset_benchmarks: {
    total_samples: number
    average_score: number
    median_score: number
    min_score: number
    max_score: number
    tier_distribution: Array<{
      tier: "Specialty Grade" | "Premium Grade" | "Commercial Grade"
      count: number
      percentage: number
    }>
    score_distribution: Array<{
      range: string
      count: number
    }>
  }
  session_stats: {
    total_predictions: number
    average_predicted_score: number | null
    tier_counts: Record<string, number>
    top_predicted_origins: Array<{ country: string; count: number }>
    recent_predictions: Array<{
      timestamp: string
      species: string
      country_of_origin: string
      variety: string | null
      processing_method: string | null
      predicted_total_cup_points: number
      tier: string
    }>
  }
}
