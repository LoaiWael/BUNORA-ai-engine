export interface ModelsSummaryDto {
  best_model: string
  test_mae: number
  baseline_mae: number
  mae_improvement_pct: number
  test_rmse: number
  test_r2: number
  cv_folds: number
  test_size: number
  random_state: number
  feature_columns: string[]
  target_column: string
  best_hyperparameters: string
}

export interface ModelMetricDto {
  name: string
  category: "Baseline" | "Linear" | "Ensemble" | "Boosting" | "Other"
  cv_mae_mean: number | null
  cv_mae_std: number | null
  test_mae: number | null
  test_rmse: number | null
  test_r2: number | null
  status: "Baseline" | "Evaluated" | "Best Candidate"
  hyperparameters: string
}

export interface PipelineStepDto {
  step: number
  title: string
  arabic_title: string
  description: string
  output_artifact: string
}

export interface ModelsOverviewResponse {
  summary: ModelsSummaryDto
  models: ModelMetricDto[]
  pipeline_steps: PipelineStepDto[]
}
