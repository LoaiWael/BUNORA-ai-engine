import { Link } from "react-router"
import {
  ArrowLeft,
  Coffee,
  HelpCircle,
  FlaskConical,
  BookOpen,
  Globe2,
  Sprout,
  Layers,
  Mountain,
  AlertCircle,
  ShieldCheck,
  Compass,
  Thermometer,
} from "lucide-react"
import heroCoffeeImg from "@/assets/images/hero-coffee-expand.jpg"
import roastLevelsImg from "@/assets/images/roast-levels.jpg"
import coffeeOriginFarmImg from "@/assets/images/coffee-origin-farm.jpg"
import coffeeBrewingImg from "@/assets/images/coffee-brewing.jpg"
import { Button } from "@/components/ui/button"
import ScrollExpand from "@/components/ui/scroll-expand"
import { useEffectPreferences } from "@/hooks/use-effect-preferences"
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/animations"

const PROBLEM_ITEMS = [
  {
    icon: HelpCircle,
    title: "مصطلحات متخصصة ومعقدة",
    description:
      "تحمل عبوات القهوة تفاصيل مثل السلالة النباتية وطرق المعالجة والارتفاع عن سطح البحر، وهي مفاهيم يصعب على المستهلك العادي ربطها بجودة الكوب.",
  },
  {
    icon: FlaskConical,
    title: "صعوبة الوصول إلى التقييم الاحترافي",
    description:
      "يعتمد التقييم المعتمد للقهوة على جلسات تذوق حسية (Cupping) يجريها خبراء معتمدون (Q-Graders)، وهو مسار غير متاح للمستهلك عند الشراء.",
  },
  {
    icon: BookOpen,
    title: "غياب الإرشاد العملي بعد الشراء",
    description:
      "كثيراً ما يشتري محبو القهوة حبوباً جيدة لكنهم يفتقرون إلى توصيات واضحة لطريقة التحضير المناسبة أو أسلوب الحفظ الذي يحافظ على نكهتها.",
  },
]

const HOW_IT_WORKS_STEPS = [
  {
    number: "01",
    title: "أدخل بيانات قهوتك",
    description:
      "حدّد النوع النباتي، بلد المنشأ، السلالة، وطريقة المعالجة مع الخصائص المتاحة من عبوة البن أو اختر إحدى العينات الجاهزة.",
  },
  {
    number: "02",
    title: "تحليل النموذج الذكي",
    description:
      "يعالج نموذج التعلم الآلي المدرب على قاعدة بيانات معهد جودة القهوة (CQI) هذه المعطيات دون أي مؤشرات تذوق مسبقة.",
  },
  {
    number: "03",
    title: "استلم تقدير الجودة",
    description:
      "يظهر لك التقدير التقريبي من 100 نقطة مع التصنيف المقابل ومقدار إسهام كل خاصية في النتيجة.",
  },
  {
    number: "04",
    title: "توصيات التحضير والحفظ",
    description:
      "نقدّم لك إرشادات عملية مقترحة لاستخلاص أفضل مذاق ممكن وحفظ الحبوب بعيداً عن الرطوبة والضوء.",
  },
]

const INPUT_FEATURES = [
  {
    icon: Coffee,
    title: "النوع النباتي (Species)",
    badge: "Arabica / Robusta",
    description:
      "يميز بين بن Arabica المعروف بنكهاته العطرية المتنوعة وحموضته المتوازنة، وبن Robusta الذي يمتاز بقوام أكثر كثافة ونسبة كافيين أعلى.",
  },
  {
    icon: Globe2,
    title: "بلد المنشأ (Country of Origin)",
    badge: "المناخ والتربة",
    description:
      "البلد الذي زُرعت فيه الحبوب مثل إثيوبيا أو كولومبيا أو البرازيل؛ إذ تنعكس خصائص التربة والأمطار على الشخصية العطرية للقهوة.",
  },
  {
    icon: Sprout,
    title: "السلالة النباتية (Variety)",
    badge: "Typica • Bourbon • Geisha",
    description:
      "الصنف الوراثي لشجرة البن، ولكل سلالة خصائص مميزة في الحلاوة والوضوح والقوام تؤثر في التقدير المتوقع للكوب.",
  },
  {
    icon: Layers,
    title: "طريقة المعالجة (Processing Method)",
    badge: "Washed • Natural • Honey",
    description:
      "أسلوب فصل الحبة عن ثمرة الكرز وتجفيفها؛ فالمعالجة المغسولة تميل للنقاء والوضوح، بينما تمنح المجففة والعسلية قواماً أغنى وحلاوة أوضح.",
  },
  {
    icon: Mountain,
    title: "الارتفاع والرطوبة (Altitude & Moisture)",
    badge: "الارتفاع • الرطوبة",
    description:
      "يسهم الارتفاع الأعلى في بطء نضج الثمرة وزيادة كثافة النكهات، فيما تعكس الرطوبة المتوازنة (10%–12%) جودة التجفيف والتخزين.",
  },
  {
    icon: AlertCircle,
    title: "العيوب الفيزيائية (Physical Defects)",
    badge: "الفئة الأولى والثانية",
    description:
      "عدد العيوب الأولية والثانوية في الحبوب الخضراء مثل الكسر أو التلف، وهي من أبرز العوامل التي تخفض صفاء الكوب وجودته.",
  },
]

export function LandingView() {
  const { prefersReducedMotion } = useEffectPreferences()

  return (
    <div className="flex flex-col">
      {/* 1 & 2. Hero Section */}
      <section id="hero-section" aria-label="واجهة المنصة الترحيبية" className="relative">
        <ScrollExpand
          src={heroCoffeeImg}
          mediaType="image"
          alt="فنجان قهوة دافئ تحيط به حبوب قهوة محمّصة"
          title="BUNORA"
          scrollHint="مرّر للأسفل لاكتشاف قهوتك"
          startWidth={36}
          startHeight={50}
          startRadius={24}
          endRadius={0}
          mediaZoom={1.32}
          scrollDistance={prefersReducedMotion ? 0 : 1.2}
          holdDistance={prefersReducedMotion ? 0 : 0.3}
          smoothing={0.1}
          overlayScrim={0.62}
          useWindowScroll
          enabled={!prefersReducedMotion}
        >
          <div className="mx-auto max-w-3xl space-y-5">
            <h1
              className="font-heading text-3xl font-extrabold leading-[1.35] tracking-normal text-hero-text sm:text-4xl lg:text-5xl"
              style={{
                textShadow:
                  "0 2px 24px color-mix(in oklch, var(--hero-scrim) 70%, transparent)",
              }}
            >
              افهم قهوتك. اكتشف جودتها. حضّرها بشكل أفضل.
            </h1>

            <p
              className="mx-auto max-w-2xl text-base leading-relaxed text-hero-text/90 sm:text-lg"
              style={{
                textShadow:
                  "0 1px 16px color-mix(in oklch, var(--hero-scrim) 70%, transparent)",
              }}
            >
              تساعدك منصة <strong className="font-semibold text-hero-text">بُنورا</strong> على فهم جودة حبوب القهوة قبل التحضير انطلاقاً من بياناتها الأساسية، وتقدّم لك توصيات عملية للتحضير والحفظ تناسب خصائص قهوتك.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button
                variant="default"
                size="lg"
                nativeButton={false}
                render={<Link to="/predict" viewTransition />}
                className="h-12 gap-2.5 rounded-xl px-7 text-sm font-bold shadow-lg hover:shadow-xl active:scale-[0.98]"
              >
                <Coffee className="size-4" />
                <span>ابدأ تحليل قهوتك</span>
                <ArrowLeft className="size-4" />
              </Button>

              <a
                href="#problem"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-hero-text/35 bg-hero-scrim/45 px-6 text-sm font-semibold text-hero-text backdrop-blur-sm transition-colors hover:bg-hero-scrim/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span>تعرّف على المنصة</span>
              </a>
            </div>
          </div>
        </ScrollExpand>
      </section>

      {/* 3. Problem Section */}
      <section id="problem" className="scroll-mt-20 py-16 sm:py-20 lg:py-24">
        <div className="page-shell space-y-12">
          <FadeIn direction="up" className="mx-auto max-w-2xl space-y-3 text-center">
            <span className="inline-flex items-center rounded-full border border-border bg-secondary/70 px-3 py-1 text-xs font-semibold text-secondary-foreground">
              المشكلة والتحدي
            </span>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              لماذا يصعب على المستهلك العادي تقييم القهوة؟
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              عند الوقوف أمام رفوف القهوة أو تصفح المتاجر، يواجه المشتري الكثير من البيانات التقنية دون وسيلة بسيطة لفهم أثرها الفعلي في الكوب.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <StaggerContainer
              staggerDelay={0.1}
              className="grid grid-cols-1 gap-4 lg:col-span-7"
            >
              {PROBLEM_ITEMS.map((item) => {
                const Icon = item.icon
                return (
                  <StaggerItem
                    key={item.title}
                    className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                  >
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Icon className="size-5" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-heading text-base font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {item.description}
                      </p>
                    </div>
                  </StaggerItem>
                )
              })}
            </StaggerContainer>

            <FadeIn direction="up" delay={0.15} className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-border bg-card p-2 shadow-sm">
                <img
                  src={roastLevelsImg}
                  alt="أربعة أطباق خزفية تعرض تدرج ألوان حبوب القهوة من البن الأخضر غير المحمص حتى التحميص الداكن"
                  loading="lazy"
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                  width={1400}
                  height={980}
                />
                <div className="px-3 py-3 text-center">
                  <p className="text-xs font-medium text-muted-foreground">
                    الفروق الدقيقة في نوع الحبوب ومعالجتها وتحميصها تصنع فرقاً كبيراً في النكهة النهائية.
                  </p>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* 4. Solution Section */}
      <section
        id="solution"
        className="scroll-mt-20 border-y border-border/70 bg-secondary/35 py-16 sm:py-20 lg:py-24"
      >
        <div className="page-shell grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <FadeIn direction="up" className="order-2 lg:order-1 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-border bg-card p-2 shadow-md">
              <img
                src={coffeeOriginFarmImg}
                alt="أغصان شجرة بن خضراء مثقلة بثمار الكرز الناضجة في مزرعة جبلية ضبابية عند شروق الشمس"
                loading="lazy"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
                width={1400}
                height={980}
              />
            </div>
          </FadeIn>

          <div className="order-1 space-y-6 lg:order-2 lg:col-span-7">
            <FadeIn direction="up" delay={0.05}>
              <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-primary">
                الحل مع بُنورا
              </span>
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                تحويل بيانات المنشأ والمعالجة إلى رؤية واضحة وسهلة الفهم
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                تجمع <strong className="text-foreground">بُنورا</strong> بين نماذج التعلم الآلي وبيانات التقييم العالمية لتمنحك تصوراً أولياً عن جودة القهوة انطلاقاً من خصائصها الأساسية قبل التذوق، وتُترجم هذا التقدير إلى خطوات عملية تناسب مطبخك.
              </p>
            </FadeIn>

            <StaggerContainer staggerDelay={0.09} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <StaggerItem className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                <div className="flex items-center gap-2.5 text-sm font-bold text-foreground">
                  <Compass className="size-4 text-primary" />
                  <span>قراءة مبسطة للتقييم</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  نعرّفك بموقع قهوتك على مقياس جودة الكوب (من 100 نقطة) مع توضيح تأثير المنشأ والارتفاع والمعالجة.
                </p>
              </StaggerItem>

              <StaggerItem className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                <div className="flex items-center gap-2.5 text-sm font-bold text-foreground">
                  <Thermometer className="size-4 text-primary" />
                  <span>توصيات تحضير وحفظ</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  إرشادات مرافقة لدرجة حرارة الماء المناسبة، أسلوب التحضير المقترح، وطريقة التخزين السليمة.
                </p>
              </StaggerItem>
            </StaggerContainer>
          </div>
        </div>
      </section>

      {/* 5. How It Works Section */}
      <section id="how-it-works" className="scroll-mt-20 py-16 sm:py-20 lg:py-24">
        <div className="page-shell space-y-12">
          <FadeIn direction="up" className="mx-auto max-w-2xl space-y-3 text-center">
            <span className="inline-flex items-center rounded-full border border-border bg-secondary/70 px-3 py-1 text-xs font-semibold text-secondary-foreground">
              آلية العمل
            </span>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              كيف تحصل على تحليل قهوتك في أربع خطوات؟
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              تجربة سريعة ومباشرة صُممت لتمنحك النتيجة والتوصيات في ثوانٍ معدودة.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <StaggerContainer
              staggerDelay={0.1}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7"
            >
              {HOW_IT_WORKS_STEPS.map((step) => (
                <StaggerItem
                  key={step.number}
                  className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <div>
                    <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary/12 font-heading text-sm font-extrabold text-primary">
                      {step.number}
                    </span>
                    <h3 className="mt-3 font-heading text-base font-bold text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {step.description}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>

            <FadeIn direction="up" delay={0.15} className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-border bg-card p-2 shadow-sm">
                <img
                  src={coffeeBrewingImg}
                  alt="تحضير القهوة بالتقطير اليدوي عبر قمع زجاجي وإبريق عنبرية اللون على سطح حجري دافئ"
                  loading="lazy"
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                  width={1400}
                  height={980}
                />
                <div className="px-3 py-3 text-center">
                  <p className="text-xs font-medium text-muted-foreground">
                    فهم خصائص البن يوجّهك نحو طريقة التقطير أو الاستخلاص الأنسب لإبراز نكهته.
                  </p>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* 6. Features & Requested User Information Section */}
      <section
        id="features"
        className="scroll-mt-20 border-y border-border/70 bg-muted/35 py-16 sm:py-20 lg:py-24"
      >
        <div className="page-shell space-y-12">
          <FadeIn direction="up" className="mx-auto max-w-2xl space-y-3 text-center">
            <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-primary">
              المعلومات المطلوبة والمزايا
            </span>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              البيانات التي تدخلها لتقدير جودة قهوتك
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              تعتمد المنصة على معلومات واضحة تسبق مرحلة التذوق، ويمكنك العثور على معظمها مباشرةً على ملصق عبوة القهوة.
            </p>
          </FadeIn>

          <StaggerContainer
            staggerDelay={0.08}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {INPUT_FEATURES.map((feat) => {
              const Icon = feat.icon
              return (
                <StaggerItem
                  key={feat.title}
                  className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="size-5" />
                      </div>
                      <span className="rounded-md bg-secondary px-2.5 py-1 text-[11px] font-semibold text-secondary-foreground" dir="ltr">
                        {feat.badge}
                      </span>
                    </div>
                    <h3 className="font-heading text-base font-bold text-foreground">
                      {feat.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {feat.description}
                    </p>
                  </div>
                </StaggerItem>
              )
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* 7. Transparency Section */}
      <section id="transparency" className="scroll-mt-20 py-16 sm:py-20">
        <div className="page-shell">
          <FadeIn direction="up">
            <div className="mx-auto max-w-4xl rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-10">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <ShieldCheck className="size-6" />
                </div>
                <div className="space-y-3">
                  <span className="inline-block rounded-md bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">
                    الشفافية العلمية
                  </span>
                  <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
                    تقدير تجريبي إرشادي — وليس فحصاً مخبرياً معتمداً
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    نؤمن في بُنورا بالوضوح التام مع المستخدمين: النتيجة التي تعرضها المنصة هي <strong className="text-foreground">تقدير إحصائي تجريبي</strong> مستند إلى بيانات تدريب تاريخية من معهد جودة القهوة (CQI)، ولا تُغني عن التقييم الحسي المعتمد الذي يجريه خبراء التذوق (<span dir="ltr">Q-Graders</span>).
                  </p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    يتضمن كل تقدير هامش خطأ إحصائياً متوقعاً؛ لأن الطعم الفعلي للكوب يتأثر أيضاً بعوامل لاحقة مثل درجة التحميص ومهارة المحمصة، وطزاجة الحبوب، وجودة المياه، وطريقة التحضير اليومية.
                  </p>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 8. Final Call-to-Action Section */}
      <section className="pb-16 pt-4 sm:pb-24">
        <div className="page-shell">
          <FadeIn direction="up">
            <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-secondary via-card to-accent/60 px-6 py-12 text-center shadow-md sm:px-12 sm:py-16">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 end-1/4 size-64 rounded-full bg-primary/12 blur-3xl"
              />
              <div className="relative mx-auto max-w-2xl space-y-5">
                <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  هل لديك عبوة قهوة ترغب في معرفة تقدير جودتها الآن؟
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  جرّب أداة تحليل القهوة التفاعلية أو استعرض عينات القهوة الجاهزة لتحصل على النتيجة التقديرية وإرشادات التحضير والحفظ المناسبة.
                </p>
                <div className="pt-2">
                  <Link
                    to="/predict"
                    viewTransition
                    className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-primary px-7 py-3.5 text-sm font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg active:scale-[0.98]"
                  >
                    <Coffee className="size-4" />
                    <span>ابدأ تحليل قهوتك</span>
                    <ArrowLeft className="size-4" />
                  </Link>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  )
}
