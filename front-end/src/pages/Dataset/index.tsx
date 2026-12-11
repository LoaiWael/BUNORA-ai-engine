import { DatasetExplorer } from "@/features/dataset-explorer/components/DatasetExplorer"
import { useDocumentTitle } from "@/hooks/use-document-title"

export default function DatasetPage() {
  useDocumentTitle("استكشاف بيانات CQI")
  return (
    <div className="page-shell pb-16">
      <DatasetExplorer />
    </div>
  )
}
