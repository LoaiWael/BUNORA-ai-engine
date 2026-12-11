import { useEffect, useState } from "react"
import { Link, NavLink, useLocation } from "react-router"
import {
  Coffee,
  Moon,
  Sun,
  ArrowLeft,
  Menu,
  X,
  BarChart3,
  Database,
  GraduationCap,
} from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface NavbarProps {
  isDark: boolean
  toggleTheme: () => void
}

const SECTION_LINKS = [
  { hash: "#problem", label: "التحدي والحل" },
  { hash: "#how-it-works", label: "كيف يعمل" },
  { hash: "#features", label: "البيانات المطلوبة" },
  { hash: "#transparency", label: "الشفافية" },
]

const PAGE_LINKS = [
  { path: "/models", label: "مقارنة النماذج", icon: BarChart3 },
  { path: "/dataset", label: "بيانات CQI", icon: Database },
  { path: "/about", label: "عن المشروع", icon: GraduationCap },
]

export function Navbar({ isDark, toggleTheme }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [heroScrollState, setHeroScrollState] = useState<{
    pastHero: boolean
    overPhoto: boolean
  }>({ pastHero: false, overPhoto: false })
  const location = useLocation()
  const isLanding = location.pathname === "/"

  useEffect(() => {
    if (!isLanding) {
      return
    }

    const syncScrollState = () => {
      const heroEl = document.getElementById("hero-section")
      if (!heroEl) {
        setHeroScrollState({
          pastHero: window.scrollY > window.innerHeight * 1.4,
          overPhoto: window.scrollY > window.innerHeight * 0.65,
        })
        return
      }
      const rect = heroEl.getBoundingClientRect()
      const pastHero = rect.bottom <= 72
      const reducedOrFullScreen = heroEl.offsetHeight <= window.innerHeight * 1.15
      const overPhoto = !pastHero && (reducedOrFullScreen || window.scrollY > window.innerHeight * 0.65)
      setHeroScrollState((prev) =>
        prev.pastHero === pastHero && prev.overPhoto === overPhoto
          ? prev
          : { pastHero, overPhoto }
      )
    }

    syncScrollState()
    window.addEventListener("scroll", syncScrollState, { passive: true })
    window.addEventListener("resize", syncScrollState)
    return () => {
      window.removeEventListener("scroll", syncScrollState)
      window.removeEventListener("resize", syncScrollState)
    }
  }, [isLanding])

  const useSolidSurface = !isLanding || heroScrollState.pastHero || mobileMenuOpen
  const overDarkHeroPhoto = isLanding && !useSolidSurface && heroScrollState.overPhoto

  return (
    <header
      className={`${
        isLanding ? "fixed inset-x-0 top-0" : "sticky top-0"
      } z-40 w-full transition-[background-color,border-color,backdrop-filter] duration-300 ${
        useSolidSurface
          ? "border-b border-border/80 bg-background/85 backdrop-blur-md"
          : overDarkHeroPhoto
            ? "border-b border-transparent bg-gradient-to-b from-hero-scrim/65 via-hero-scrim/25 to-transparent"
            : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="page-shell flex h-16 items-center justify-between gap-3">
        {/* Brand Logo (Start in RTL) */}
        <Link
          to="/"
          viewTransition
          aria-label="العودة إلى الصفحة الرئيسية - شعار بونورا"
          className="group/brand flex items-center gap-3 rounded-xl text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={() => {
            setMobileMenuOpen(false)
            window.scrollTo({ top: 0, behavior: "smooth" })
          }}
        >
          <div className="flex h-9 aspect-3/2 shrink-0 items-center justify-center transition-transform duration-200 group-hover/brand:scale-[1.03] sm:h-11">
            <img
              src="/images/bunora-logo.png"
              alt="شعار بونورا"
              className={`size-full object-contain transition-all duration-300 ${
                overDarkHeroPhoto
                  ? "mix-blend-normal brightness-125 drop-shadow-[0_1px_8px_var(--hero-text)]"
                  : "mix-blend-multiply dark:rounded-lg dark:mix-blend-normal"
              }`}
              width={66}
              height={44}
              loading="eager"
              decoding="async"
            />
          </div>
          <div className="hidden leading-tight sm:block">
            {/* <span className="inline-block rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-secondary-foreground">
              BUNORA
            </span>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              منصة ذكاء القهوة وجودة الكوب
            </p> */}
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-1 lg:flex"
        >
          {SECTION_LINKS.map((item) =>
            isLanding ? (
              <a
                key={item.hash}
                href={item.hash}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  overDarkHeroPhoto
                    ? "text-hero-text/85 hover:bg-hero-text/15 hover:text-hero-text"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.hash}
                to={`/${item.hash}`}
                viewTransition
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {item.label}
              </Link>
            )
          )}

          <span
            className={`mx-1 h-4 w-px transition-colors ${
              overDarkHeroPhoto ? "bg-hero-text/30" : "bg-border"
            }`}
            aria-hidden="true"
          />

          {PAGE_LINKS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              viewTransition
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${isActive
                  ? "bg-secondary text-secondary-foreground font-semibold"
                  : overDarkHeroPhoto
                    ? "text-hero-text/85 hover:bg-hero-text/15 hover:text-hero-text"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions (End in RTL) */}
        <div className="flex items-center gap-2">
          <TooltipProvider delay={150}>
            <Tooltip>
              <TooltipTrigger
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? "التبديل إلى الوضع النهاري" : "التبديل إلى الوضع الليلي"}
                className={`flex size-9 items-center justify-center rounded-lg border transition-colors ${
                  overDarkHeroPhoto
                    ? "border-hero-text/25 bg-hero-scrim/45 text-hero-text hover:bg-hero-scrim/65"
                    : "border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={6}>
                {isDark ? "الوضع النهاري" : "الوضع الليلي"}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Link
            to="/predict"
            viewTransition
            className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.98]"
          >
            <Coffee className="size-3.5" />
            <span>ابدأ تحليل قهوتك</span>
            <ArrowLeft className="size-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={mobileMenuOpen}
            className={`flex size-9 items-center justify-center rounded-lg border transition-colors lg:hidden ${
              overDarkHeroPhoto
                ? "border-hero-text/25 bg-hero-scrim/45 text-hero-text hover:bg-hero-scrim/65"
                : "border-border bg-card text-foreground hover:bg-muted"
            }`}
          >
            {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-card/95 px-4 py-4 backdrop-blur-md lg:hidden">
          <div className="page-shell space-y-3 px-0">
            <div className="grid grid-cols-2 gap-2">
              {SECTION_LINKS.map((item) =>
                isLanding ? (
                  <a
                    key={item.hash}
                    href={item.hash}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.hash}
                    to={`/${item.hash}`}
                    viewTransition
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {item.label}
                  </Link>
                )
              )}
            </div>

            <div className="flex flex-wrap gap-2 border-t border-border pt-3">
              {PAGE_LINKS.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    viewTransition
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${isActive
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                      }`
                    }
                  >
                    <Icon className="size-3.5" />
                    <span>{item.label}</span>
                  </NavLink>
                )
              })}
            </div>

            <Link
              to="/predict"
              viewTransition
              onClick={() => setMobileMenuOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90"
            >
              <Coffee className="size-4" />
              <span>ابدأ تحليل قهوتك</span>
              <ArrowLeft className="size-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
