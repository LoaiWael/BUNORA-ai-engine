import { PredictionStudio } from "@/features/prediction/components/PredictionStudio"
import { useDocumentTitle } from "@/hooks/use-document-title"

export default function PredictPage() {
  useDocumentTitle("تحليل جودة القهوة")
  return (
    <div className="page-shell pb-16">
      <PredictionStudio />
    </div>
  )
}
