import { Link } from "react-router"
import { GraduationCap, Sparkles } from "lucide-react"
import { BackendStatusBadge } from "@/features/health/components/BackendStatusBadge"

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card/70 py-10 text-sm">
      <div className="page-shell flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3.5">
            <Link
              to="/"
              viewTransition
              aria-label="العودة إلى أعلى الصفحة - شعار بونورا"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="group/footer-brand flex h-14 aspect-3/2 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:h-16"
            >
              <img
                src="/images/bunora-logo.png"
                alt="شعار بونورا"
                className="size-full object-contain mix-blend-multiply dark:rounded-lg dark:mix-blend-normal"
                width={96}
                height={64}
                loading="lazy"
                decoding="async"
              />
            </Link>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-heading text-base font-bold text-foreground">
                  BUNORA
                </span>
                <span className="text-xs font-medium text-primary">
                  «لكل حبة بن حكاية»
                </span>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
                منصة مساعدة لفهم خصائص حبوب القهوة وتقدير جودة الكوب بالاعتماد على التعلم الآلي وبيانات معهد جودة القهوة (CQI).
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 md:items-end">
          <nav aria-label="روابط التذييل" className="flex flex-wrap items-center gap-4 text-xs font-medium">
            <Link
              to="/"
              viewTransition
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              الرئيسية
            </Link>
            <Link
              to="/predict"
              viewTransition
              className="text-primary transition-colors hover:underline"
            >
              تحليل القهوة
            </Link>
            <Link
              to="/models"
              viewTransition
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              مقارنة النماذج
            </Link>
            <Link
              to="/dataset"
              viewTransition
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              بيانات CQI
            </Link>
            <Link
              to="/about"
              viewTransition
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              عن المشروع
            </Link>
          </nav>

          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <BackendStatusBadge />
            <span className="hidden sm:inline text-border">•</span>
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="size-3.5 text-primary" />
              <span>كلية الحاسبات والمعلومات — جامعة المنصورة</span>
            </span>
            <span className="hidden sm:inline text-border">•</span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-primary" />
              <span>بإشراف د. سارة السيد المتولي</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
