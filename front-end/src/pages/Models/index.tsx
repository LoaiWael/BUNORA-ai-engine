import { ModelBenchmark } from "@/features/model-comparison/components/ModelBenchmark"
import { useDocumentTitle } from "@/hooks/use-document-title"

export default function ModelsPage() {
  useDocumentTitle("مقارنة نماذج التعلم الآلي")
  return (
    <div className="page-shell pb-16">
      <ModelBenchmark />
    </div>
  )
}
