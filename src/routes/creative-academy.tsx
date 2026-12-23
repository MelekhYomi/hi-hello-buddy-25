import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  CalendarRange,
  Check,
  Compass,
  Cpu,
  GraduationCap,
  Heart,
  Laptop,
  MapPin,
  Palette,
  Printer,
  Target,
  Timer,
  Users,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AcademyApplicationForm } from "@/components/academy-application-form";
import { BUSINESS_ID, breadcrumbJsonLd, fitTitle, seoHead } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

/**
 * C Imperium Creative Academy — the 2027 Design, Print & Branding cohort.
 * A dedicated page (nav: "Creative Academy") with the programme details, a
 * two-phase 12-month timeline and the on-site application form. Applications
 * are reviewed by hand; there is no payment at this stage.
 */

const DESCRIPTION =
  "Join the C Imperium Creative Academy 2027 cohort in Jos, Nigeria: a 12-month design, print and branding programme — six months of structured training plus a six-month internship. Only 3 admission slots. Apply now.";

export const Route = createFileRoute("/creative-academy")({
  headers: () => ({
    "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
  }),
  head: () =>
    seoHead({
      title: fitTitle("Creative Academy — 2027 Cohort"),
      description: DESCRIPTION,
      path: "/creative-academy",
      jsonLd: [
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Creative Academy", path: "/creative-academy" },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "Course",
          name: "C Imperium Creative Academy — 2027 Design, Print & Branding Cohort",
          description: DESCRIPTION,
          url: `${SITE_URL}/creative-academy`,
          provider: { "@id": BUSINESS_ID },
          courseMode: "onsite",
          inLanguage: "en",
          offers: {
            "@type": "Offer",
            price: "150000",
            priceCurrency: "NGN",
            availability: "https://schema.org/LimitedAvailability",
            url: `${SITE_URL}/creative-academy#apply`,
          },
        },
      ],
    }),
  component: CreativeAcademyPage,
});

/* ------------------------------------------------------------------ */
/* Programme content                                                   */
/* ------------------------------------------------------------------ */

const LEARN_MODULES = [
  {
    icon: Palette,
    title: "GRAPHIC DESIGN",
    points: [
      "Design principles, typography and colour theory.",
      "CorelDRAW and Adobe design applications.",
      "Intro to Logo design, visual identity and marketing designs.",
    ],
  },
  {
    icon: Printer,
    title: "PRINT PRODUCTION",
    points: [
      "Paper types, sizes and printing materials.",
      "Print preparation and production processes.",
      "Printing techniques and finishing.",
    ],
  },
  {
    icon: Target,
    title: "BRANDING",
    points: [
      "Branding fundamentals and brand identity.",
      "Intro to Logo development and brand applications.",
      "Corporate identity and brand communication.",
    ],
  },
] as const;

const PHASES = [
  {
    n: "01",
    months: "Months 1–6",
    kind: "Structured Training",
    title: "LEARN & DEVELOP",
    intro:
      "Learn the fundamentals, participate in practical sessions, complete creative assignments and develop foundational skills across design, print and branding.",
    points: [] as string[],
  },
  {
    n: "02",
    months: "Months 7–12",
    kind: "Compulsory Internship",
    title: "PRACTISE & GROW",
    intro: "Gain practical industry experience by:",
    points: [
      "Working on actual design, print and branding projects.",
      "Participating in production and creative execution.",
      "Building a professional portfolio.",
      "Assisting in teaching and mentoring new learners.",
    ],
  },
] as const;

const REQUIREMENTS = [
  {
    n: "01",
    icon: Laptop,
    title: "A GOOD LAPTOP",
    intro: "Recommended specifications:",
    points: [
      "Processor: Intel Core i5 (8th Gen or newer) / AMD Ryzen 5.",
      "RAM: Minimum 8GB (16GB recommended).",
      "Storage: Minimum 256GB SSD.",
      "Operating System: Windows 10/11 (64-bit).",
      "Display: 14 inches or larger.",
    ],
  },
  {
    n: "02",
    icon: Heart,
    title: "A WILLING HEART",
    intro: "",
    points: [
      "A positive attitude, willingness to learn, openness to correction and readiness to grow.",
    ],
  },
  {
    n: "03",
    icon: CalendarRange,
    title: "COMMITMENT",
    intro: "",
    points: ["Availability for the six-month training and compulsory six-month internship."],
  },
] as const;

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

function CreativeAcademyPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* ---------------- Hero ---------------- */}
      <section className="relative isolate overflow-hidden pt-12 grain">
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.21 0.013 240) 0%, oklch(0.16 0.012 240) 55%, oklch(0.19 0.02 250) 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute -top-40 right-0 -z-10 h-[520px] w-[520px] rounded-full blur-3xl"
          style={{
            background: "radial-gradient(circle, oklch(0.85 0.18 95 / 0.16) 0%, transparent 65%)",
          }}
        />
        <div
          className="pointer-events-none absolute bottom-0 left-0 -z-10 h-[360px] w-[360px] rounded-full blur-3xl"
          style={{
            background: "radial-gradient(circle, oklch(0.85 0.18 95 / 0.08) 0%, transparent 70%)",
          }}
        />

        <div className="mx-auto grid max-w-7xl gap-12 px-6 pb-20 pt-16 md:px-16 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:pb-28 lg:pt-24">
          <div>
            <span className="inline-flex items-center gap-2 border border-imperium bg-imperium/10 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.24em] text-imperium">
              <Users className="h-3.5 w-3.5" /> Only 3 admission slots available
            </span>

            <h1
              className="mt-6 font-display uppercase"
              style={{ fontSize: "clamp(2.4rem, 6vw, 5rem)", lineHeight: 0.98 }}
            >
              <span className="block text-foreground">C Imperium</span>
              <span className="block text-imperium">Creative Academy</span>
            </h1>

            <p className="mt-5 max-w-xl font-mono text-xs uppercase tracking-[0.26em] text-muted-foreground sm:text-sm">
              2027 Design, Print &amp; Branding Cohort
            </p>

            <p
              className="mt-6 max-w-xl text-lg font-medium text-foreground sm:text-2xl"
              style={{ letterSpacing: "0.04em" }}
            >
              Learn. Create. Practise. Become.
            </p>

            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              A practical 12-month skills programme that combines six months of structured training
              with six months of compulsory internship — preparing you to work as a creative
              professional in design, print production and branding.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#apply" className="btn-cta inline-flex h-12 items-center gap-2 px-8">
                Apply now <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#journey"
                className="inline-flex h-12 items-center gap-2 border border-border px-8 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:border-imperium hover:text-imperium"
              >
                The 12-month journey
              </a>
            </div>
          </div>

          {/* Programme details card */}
          <aside className="rounded-lg border border-imperium/40 bg-card/80 p-6 backdrop-blur-sm md:p-8">
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-imperium">
              Programme details
            </span>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-start justify-between gap-4 border-b border-border/50 pb-4">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Timer className="h-4 w-4 text-imperium" /> Duration
                </dt>
                <dd className="text-right font-medium text-foreground">12 Months</dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-border/50 pb-4">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <BadgeCheck className="h-4 w-4 text-imperium" /> Training fee
                </dt>
                <dd className="text-right">
                  <span className="font-display text-lg text-imperium">₦150,000</span>{" "}
                  <span className="text-xs text-muted-foreground line-through">₦200,000</span>
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-border/50 pb-4">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Users className="h-4 w-4 text-imperium" /> Admission capacity
                </dt>
                <dd className="text-right font-medium text-foreground">3 Participants</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4 text-imperium" /> Location
                </dt>
                <dd className="text-right font-medium text-foreground">
                  C Imperium, Jos, Plateau State
                </dd>
              </div>
            </dl>
            <a
              href="#apply"
              className="btn-cta mt-6 flex h-12 w-full items-center justify-center gap-2"
            >
              Apply now <ArrowRight className="h-4 w-4" />
            </a>
            <p className="mt-3 text-center text-[11px] leading-relaxed text-muted-foreground">
              All applications are subject to review and selection.
            </p>
          </aside>
        </div>
      </section>

      {/* ---------------- About ---------------- */}
      <section id="about" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 md:px-16">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-imperium">
              About the academy
            </span>
            <h2 className="mt-3 font-display text-3xl leading-tight md:text-5xl">
              Creativity, trained <span className="text-imperium">for the real world.</span>
            </h2>
            <div className="mt-6 h-px w-24 bg-imperium" />
          </div>
          <div className="space-y-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>
              The C Imperium Creative Academy is a practical skills development initiative designed
              to equip aspiring creatives with foundational knowledge and hands-on experience in
              graphic design, print production and branding.
            </p>
            <p>
              Our 12-month programme combines six months of structured training with six months of
              compulsory internship, preparing participants to apply their skills in a professional
              creative environment.
            </p>
            <p className="text-foreground">
              Our goal is to develop creative professionals who understand not just design, but how
              to create value through design, print and branding.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------- What you will learn ---------------- */}
      <section id="learn" className="border-y border-border/40 bg-card/30 scroll-mt-24">
        <div className="mx-auto max-w-7xl px-6 py-20 md:px-16">
          <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-imperium">
            What you will learn
          </span>
          <h2 className="mt-3 font-display text-3xl md:text-5xl">Three crafts. One skill set.</h2>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {LEARN_MODULES.map((m) => (
              <div
                key={m.title}
                className="rounded-lg border border-border/60 bg-card p-6 transition-colors hover:border-imperium/60 md:p-7"
              >
                <m.icon className="h-7 w-7 text-imperium" />
                <h3 className="mt-4 font-mono text-xs uppercase tracking-[0.22em] text-foreground">
                  {m.title}
                </h3>
                <div className="mt-4 h-px w-12 bg-imperium/60" />
                <ul className="mt-4 space-y-3">
                  {m.points.map((p) => (
                    <li
                      key={p}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-imperium" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- The 12-month journey ---------------- */}
      <section id="journey" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 md:px-16">
        <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-imperium">
          The 12-month journey
        </span>
        <h2 className="mt-3 font-display text-3xl md:text-5xl">Two phases. One transformation.</h2>

        {/* Timeline bar: phase one filled, phase two outlined */}
        <div className="mt-12 hidden md:block">
          <div className="flex h-3 overflow-hidden rounded-full border border-imperium/50">
            <div className="w-1/2 bg-imperium" />
            <div className="w-1/2 bg-imperium/10" />
          </div>
          <div className="mt-2.5 flex justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            <span>Month 1</span>
            <span className="text-imperium">Month 6 — internship begins</span>
            <span>Month 12</span>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {PHASES.map((phase) => (
            <div
              key={phase.n}
              className={`relative rounded-lg border p-6 md:p-8 ${
                phase.n === "01"
                  ? "border-imperium/60 bg-imperium/[0.04]"
                  : "border-border/60 bg-card"
              }`}
            >
              <div className="flex items-center gap-4">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-mono text-sm font-bold ${
                    phase.n === "01"
                      ? "bg-imperium text-charleston"
                      : "border border-imperium text-imperium"
                  }`}
                >
                  {phase.n}
                </span>
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-imperium">
                    {phase.months}
                  </span>
                  <p className="text-xs italic text-muted-foreground">{phase.kind}</p>
                </div>
              </div>

              <h3 className="mt-6 font-display text-2xl md:text-3xl">{phase.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{phase.intro}</p>

              {phase.points.length > 0 && (
                <ul className="mt-4 space-y-3">
                  {phase.points.map((p) => (
                    <li
                      key={p}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-imperium" />
                      {p}
                    </li>
                  ))}
                </ul>
              )}

              {phase.n === "01" && (
                <p className="mt-6 flex items-start gap-2.5 border-l-2 border-imperium bg-imperium/5 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                  <Compass className="mt-0.5 h-4 w-4 shrink-0 text-imperium" />
                  Every phase ends with practical assignments, so you graduate with work — not just
                  notes.
                </p>
              )}

              {phase.n === "02" && (
                <p className="mt-6 flex items-start gap-2.5 border-l-2 border-imperium bg-imperium/5 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                  <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-imperium" />
                  <span>
                    <strong className="text-foreground">Internship Opportunity:</strong>{" "}
                    Participants may earn stipends based on performance, assigned responsibilities
                    and available opportunities. Stipends are not guaranteed.
                  </span>
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Who can apply */}
        <div className="mt-16 grid gap-6 rounded-lg border border-border/60 bg-card p-6 md:grid-cols-[1fr_1.4fr] md:p-8">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-imperium">
              Who can apply?
            </span>
            <h3 className="mt-3 font-display text-2xl">Beginners welcome.</h3>
          </div>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              The programme is open to beginners and aspiring creatives. No previous design
              experience is required.
            </p>
            <p>
              Applicants must demonstrate a willingness to learn, discipline, creativity and
              commitment to the full 12-month programme.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------- Requirements ---------------- */}
      <section id="requirements" className="border-y border-border/40 bg-card/30 scroll-mt-24">
        <div className="mx-auto max-w-7xl px-6 py-20 md:px-16">
          <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-imperium">
            Requirements
          </span>
          <h2 className="mt-3 font-display text-3xl md:text-5xl">What you need to come with.</h2>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {REQUIREMENTS.map((r) => (
              <div key={r.n} className="rounded-lg border border-border/60 bg-card p-6 md:p-7">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-imperium font-mono text-sm text-imperium">
                    {r.n}
                  </span>
                  <r.icon className="h-5 w-5 text-imperium" />
                </div>
                <h3 className="mt-4 font-mono text-xs uppercase tracking-[0.22em] text-foreground">
                  {r.title}
                </h3>
                {r.intro && <p className="mt-3 text-sm text-muted-foreground">{r.intro}</p>}
                <ul className="mt-4 space-y-2.5">
                  {r.points.map((p) => (
                    <li
                      key={p}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-imperium" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Investment ---------------- */}
      <section
        id="investment"
        className="mx-auto max-w-4xl scroll-mt-24 px-6 py-20 text-center md:px-16"
      >
        <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-imperium">
          Programme investment
        </span>
        <h2 className="mt-3 font-display text-3xl md:text-5xl">Train for less. Earn for life.</h2>

        <div className="mt-10 rounded-lg border border-imperium/40 bg-card p-8 md:p-12">
          <p className="font-display text-6xl text-imperium md:text-7xl">₦150,000</p>
          <p className="mt-3 text-sm text-muted-foreground">
            Standard fee <span className="line-through">₦200,000</span> — discounted for the 2027
            cohort.
          </p>
          <div className="mx-auto mt-6 h-px w-24 bg-imperium" />
          <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-muted-foreground">
            This covers the six-month structured training programme, including practical sessions,
            assignments and studio access. The six-month internship follows at no extra cost.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center gap-2 border border-imperium bg-imperium/10 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-imperium">
              <Users className="h-3.5 w-3.5" /> Only 3 participants will be admitted
            </span>
          </div>

          <a href="#apply" className="btn-cta mt-8 inline-flex h-12 items-center gap-2 px-10">
            Apply now <ArrowRight className="h-4 w-4" />
          </a>
          <p className="mt-4 text-xs text-muted-foreground">
            No payment is required to apply. All applications are subject to review and selection.
          </p>
        </div>
      </section>

      {/* ---------------- Graduation ---------------- */}
      <section className="border-y border-border/40 bg-card/30">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 md:grid-cols-[auto_1fr] md:items-center md:px-16">
          <GraduationCap className="h-14 w-14 text-imperium" />
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-imperium">
              Graduation &amp; certification
            </span>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Participants who successfully complete both phases and meet the programme's assessment
              requirements will receive a{" "}
              <span className="text-foreground">Certificate of Completion from C Imperium</span>,
              alongside practical project experience and a portfolio of their work.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------- Apply ---------------- */}
      <section id="apply" className="mx-auto max-w-3xl scroll-mt-24 px-6 py-20 md:px-16">
        <div className="text-center">
          <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-imperium">
            Ready to begin your creative journey?
          </span>
          <h2 className="mt-3 font-display text-3xl md:text-5xl">
            Applications are now open for the <span className="text-imperium">2027 cohort.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            We are admitting only <span className="text-foreground">THREE (3) PARTICIPANTS</span> to
            ensure focused learning, mentorship and practical exposure. If you're passionate about
            creativity and ready to develop valuable skills, we invite you to apply.
          </p>
          <p className="mt-6 font-mono text-xs uppercase tracking-[0.3em] text-imperium sm:text-sm">
            Learn. Create. Practise. Become.
          </p>
        </div>

        <div className="mt-12">
          <AcademyApplicationForm />
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Timer className="h-3.5 w-3.5 text-imperium" /> Duration: 12 months
          </span>
          <span className="flex items-center gap-1.5">
            <BadgeCheck className="h-3.5 w-3.5 text-imperium" /> Fee: ₦150,000
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-imperium" /> Capacity: 3 participants
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-imperium" /> Jos, Plateau State
          </span>
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          All applications are subject to review and selection. Applying does not guarantee
          admission.
        </p>
      </section>

      {/* ---------------- Academy sign-off ---------------- */}
      <section className="border-t border-border/40 bg-ink">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-6 py-14 text-center md:px-16">
          <span className="font-display text-3xl text-imperium md:text-4xl">C IMPERIUM</span>
          <span className="h-px w-16 bg-imperium/60" />
          <p className="font-mono text-xs uppercase tracking-[0.34em] text-muted-foreground sm:text-sm">
            Stand Out. Dominate.
          </p>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
