import { ProjectSpecs } from "@/features/about/components/ProjectSpecs"
import { useDocumentTitle } from "@/hooks/use-document-title"

export default function AboutPage() {
  useDocumentTitle("عن المشروع والفريق")
  return (
    <div className="page-shell pb-16">
      <ProjectSpecs />
    </div>
  )
}
