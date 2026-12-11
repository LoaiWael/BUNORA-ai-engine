export interface DatasetStatsDto {
  total_records: number
  arabica_count: number
  arabica_percentage: number
  robusta_count: number
  robusta_percentage: number
  origin_count: number
  variety_count: number
  processing_methods_count: number
  average_cup_score: number
  median_cup_score: number
  min_cup_score: number
  max_cup_score: number
}

export interface ExcludedSensoryFeatureDto {
  name: string
  title_ar: string
  reason: string
  reason_ar: string
}

export interface TopOriginDto {
  country: string
  count: number
  avg_score: number
}

export interface ProcessingBreakdownDto {
  method: string
  count: number
  percentage: number
  avg_score: number
  description_ar: string
}

export interface DatasetOverviewResponse {
  stats: DatasetStatsDto
  excluded_sensory_features: ExcludedSensoryFeatureDto[]
  top_origins: TopOriginDto[]
  processing_breakdown: ProcessingBreakdownDto[]
}

export interface DatasetSampleItemDto {
  species: string | null
  country_of_origin: string | null
  variety: string | null
  processing_method: string | null
  altitude: number | null
  moisture: number | null
  category_one_defects: number | null
  category_two_defects: number | null
  total_cup_points: number | null
}

export interface DatasetSamplesResponse {
  total: number
  limit: number
  offset: number
  items: DatasetSampleItemDto[]
}

export interface DatasetSamplesParams {
  limit?: number
  offset?: number
  species?: string
  country?: string
  processing_method?: string
}
