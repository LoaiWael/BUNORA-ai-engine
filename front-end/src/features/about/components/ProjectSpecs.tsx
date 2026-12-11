import {
  GraduationCap,
  Users,
  Workflow,
  Code2,
} from "lucide-react"
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/animations"

interface TeamMember {
  name: string
  studentId: string
  section: number
  role: string
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "Mohamed Zakaria Elnemr",
    studentId: "1000287639",
    section: 6,
    role: "ML Pipeline & Cross-Validation Lead",
  },
  {
    name: "Mohamed Ibrahem Mosbah",
    studentId: "1000288256",
    section: 6,
    role: "Data Auditing & Preprocessing Engineer",
  },
  {
    name: "Mazen SaadEldin Abdalla",
    studentId: "1000287833",
    section: 6,
    role: "Hyperparameter Tuning & Evaluation",
  },
  {
    name: "Loai Wael Hassan",
    studentId: "1000287793",
    section: 6,
    role: "Frontend Architecture & UI Engineering",
  },
  {
    name: "Mohamed Ahmed Salama",
    studentId: "1000287302",
    section: 6,
    role: "FastAPI Backend & API Integration",
  },
]

export function ProjectSpecs() {
  const techStack = [
    {
      component: "Machine Learning",
      tools: ["Python", "scikit-learn", "Gradient Boosting", "pandas", "NumPy", "Joblib"],
    },
    {
      component: "API Backend",
      tools: ["FastAPI", "Uvicorn", "Pydantic", "Python 3.11"],
    },
    {
      component: "Web App Frontend",
      tools: ["React 19", "TypeScript", "Tailwind CSS v4", "Vite", "Recharts"],
    },
    {
      component: "Infrastructure and Deployment",
      tools: ["Docker", "Git", "GitHub", "Pinned Dependencies"],
    },
  ]

  return (
    <div className="space-y-10 py-8">
      {/* University & Academic Header */}
      <FadeIn direction="up" delay={0.05} duration={0.4}>
        <div className="rounded-3xl border border-border bg-gradient-to-br from-card via-card to-secondary/30 p-6 shadow-xs md:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-3 py-1 text-xs font-semibold text-secondary-foreground">
                <GraduationCap className="size-3.5 text-primary" />
                <span>جامعة المنصورة • كلية الحاسبات والمعلومات</span>
              </div>
              <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                تفاصيل مشروع بُنورا الأكاديمي
              </h1>
              <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
                قسم علوم الحاسب • مشروع الذكاء الاصطناعي والتعلم الآلي • خريف 2026
              </p>
            </div>

            <div className="space-y-1 rounded-2xl border border-border bg-card p-4 text-xs shadow-xs">
              <div className="text-muted-foreground">الإشراف الأكاديمي:</div>
              <div className="font-heading text-sm font-bold text-foreground">
                د. سارة السيد المتولي
              </div>
              <div className="text-[11px] text-muted-foreground">
                قسم علوم الحاسب — جامعة المنصورة
              </div>
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Team Roster Section */}
      <FadeIn direction="up" delay={0.1}>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-primary" />
              <h2 className="font-heading text-base font-bold text-foreground">
                فريق البحث والتطوير
              </h2>
            </div>
            <span className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
              سكشن 6
            </span>
          </div>

          <StaggerContainer staggerDelay={0.07} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM_MEMBERS.map((member) => (
              <StaggerItem
                key={member.studentId}
                className="flex flex-col justify-between rounded-2xl border border-border bg-muted/20 p-4 transition-all hover:border-primary/50"
              >
                <div>
                  <div className="text-sm font-bold text-foreground" dir="ltr">
                    {member.name}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                    <span>
                      الرقم الجامعي:{" "}
                      <code className="font-mono font-semibold text-foreground" dir="ltr">
                        {member.studentId}
                      </code>
                    </span>
                    <span>•</span>
                    <span>سكشن {member.section}</span>
                  </div>
                </div>
                <div className="mt-3 border-t border-border/60 pt-2 text-xs font-medium text-primary" dir="ltr">
                  {member.role}
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </FadeIn>

      {/* Dual-Path Architecture */}
      <FadeIn direction="up" delay={0.14}>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-6 flex flex-col gap-1 border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <Workflow className="size-4 text-primary" />
              <h2 className="font-heading text-base font-bold text-foreground">
                معمارية النظام ثنائية المسار
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              فصل واضح بين مرحلة التدريب غير المتصل للنماذج ومرحلة التقدير الفوري للمستخدم
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-4 rounded-2xl border border-border bg-muted/20 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary">
                  المسار الأول: التدريب والمعايرة
                </span>
                <span className="rounded bg-secondary px-2 py-0.5 font-mono text-[10px] text-secondary-foreground" dir="ltr">
                  Offline Pipeline
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">1</span>
                  <div>
                    <div className="font-semibold text-foreground">استيراد بيانات CQI</div>
                    <div className="text-[11px] text-muted-foreground">سجلات تاريخية لحبوب Arabica وRobusta</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">2</span>
                  <div>
                    <div className="font-semibold text-foreground">التدقيق والمعالجة المسبقة</div>
                    <div className="text-[11px] text-muted-foreground">استبعاد درجات التذوق وتوحيد القيم النصية</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">3</span>
                  <div>
                    <div className="font-semibold text-foreground">التحقق المتقاطع وضبط المعاملات</div>
                    <div className="text-[11px] text-muted-foreground">اختبار 7 خوارزميات عبر 5 طيات</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">4</span>
                  <div>
                    <div className="font-semibold text-foreground">تصدير النموذج النهائي</div>
                    <div className="text-[11px] text-muted-foreground">
                      حفظ خط الأنابيب في <code className="font-mono font-semibold text-primary" dir="ltr">coffee_model.joblib</code>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-border bg-muted/20 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">
                  المسار الثاني: تجربة المستهلك الفورية
                </span>
                <span className="rounded bg-primary/10 px-2 py-0.5 font-mono text-[10px] text-primary" dir="ltr">
                  Real-Time UI
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary font-bold text-secondary-foreground">1</span>
                  <div>
                    <div className="font-semibold text-foreground">إدخال بيانات العبوة</div>
                    <div className="text-[11px] text-muted-foreground">واجهة عربية واضحة للنوع والمنشأ والسلالة والمعالجة</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary font-bold text-secondary-foreground">2</span>
                  <div>
                    <div className="font-semibold text-foreground">التحقق من المدخلات</div>
                    <div className="text-[11px] text-muted-foreground">مواءمة القيم ضمن النطاقات المعتمدة</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary font-bold text-secondary-foreground">3</span>
                  <div>
                    <div className="font-semibold text-foreground">حساب التقدير والأثر</div>
                    <div className="text-[11px] text-muted-foreground">عرض النتيجة المتوقعة وإسهام كل عامل</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">4</span>
                  <div>
                    <div className="font-semibold text-foreground">توصيات التحضير والحفظ</div>
                    <div className="text-[11px] text-muted-foreground">إرشادات عملية تساعد المستهلك على أفضل استخلاص</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </FadeIn>



      {/* Technology Stack Grid */}
      <FadeIn direction="up" delay={0.18}>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <Code2 className="size-4 text-primary" />
              <h2 className="font-heading text-base font-bold text-foreground">
                التقنيات والأدوات المستخدمة
              </h2>
            </div>
            <span className="text-xs text-muted-foreground">بيئة التطوير والبحث</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {techStack.map((stack) => (
              <div
                key={stack.component}
                className="space-y-2.5 rounded-xl border border-border bg-muted/20 p-4 text-xs"
              >
                <div className="font-bold text-foreground">{stack.component}</div>
                <div className="flex flex-wrap gap-1.5" dir="ltr">
                  {stack.tools.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-border/80 bg-card px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </FadeIn>
    </div>
  )
}
