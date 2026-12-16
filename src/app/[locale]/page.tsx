import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Zap,
  Shield,
  DollarSign,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Cloud,
  Link2,
  CalendarClock,
  Github,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CtaSection } from "@/components/cta-section";
import { TrustedBySection } from "@/components/trusted-by-section";
import { PostCard } from "@/components/posts/post-card";
import { getAllPosts } from "@/lib/posts";
import { isRedisConfigured, redis } from "@/lib/redis";

function formatRelativeTime(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return {
    alternates: {
      canonical: locale === "en" ? "/" : `/${locale}`,
      languages: {
        en: "/en",
        ko: "/ko",
        "x-default": "/",
      },
    },
    openGraph: {
      url: locale === "en" ? "/" : `/${locale}`,
    },
  };
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Landing");
  const tPosts = await getTranslations("Posts");
  const recentPosts = getAllPosts(locale).slice(0, 3);

  let totalTriggers = 0;
  let lastTriggerAt: number | null = null;
  if (isRedisConfigured) {
    try {
      [totalTriggers, lastTriggerAt] = await Promise.all([
        redis.get<number>("total_triggers").then((v) => v ?? 0),
        redis.get<number>("last_trigger_at"),
      ]);
    } catch {}
  }
  const displayCount = Math.floor(totalTriggers / 100) * 100;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-24 pt-20 text-center">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-muted px-4 py-1.5 text-sm text-muted-foreground">
            <Zap className="h-3.5 w-3.5" />
            {t("badge")}
          </div>
          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {t("heroTitle1")}
            <br />
            {t("heroTitle2")}
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground">
            {t("heroDescription")}
          </p>
          <Button asChild size="lg" className="h-12 px-8 text-base">
            <Link href="/setup?ref=hero">
              {t("heroCta")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          {displayCount > 0 && (
            <div className="mt-6 flex flex-col items-center justify-center gap-1 text-xs text-muted-foreground/70 sm:flex-row sm:gap-4">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                {t("trustedByStats", { count: displayCount.toLocaleString() })}
              </span>
              {lastTriggerAt && (
                <>
                  <span className="hidden text-border sm:inline">·</span>
                  <span>{t("trustedByLastTrigger", { time: formatRelativeTime(lastTriggerAt) })}</span>
                </>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Trusted By */}
      <TrustedBySection />

      {/* Token Math — 2T vs 3T */}
      <section className="py-20">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="mb-4 text-center text-3xl font-bold tracking-tight">
            {t("tokenMathTitle")}
          </h2>
          <p className="mx-auto mb-12 max-w-xl text-center text-muted-foreground">
            {t("tokenMathSubtitle")}
            <span className="font-medium text-foreground">
              {t("tokenMathHighlight")}
            </span>
          </p>

          {/* T definition pill */}
          <div className="mb-10 flex justify-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-4 py-1.5 text-sm">
              <span className="font-mono font-bold text-foreground">T</span>
              <span className="text-muted-foreground">
                = {t("tokenMathDefinition")}
              </span>
            </div>
          </div>

          <div className="space-y-6">
            {/* Scenario 1: Start at 9 AM — 2T */}
            <div>
              <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  {t("tokenMathScenario1Label")}
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground/70">
                    {t("tokenMathScenario1Tag")}
                  </span>
                </div>
                <div className="text-sm font-semibold tabular-nums text-muted-foreground">
                  2T{" "}
                  <span className="font-normal text-muted-foreground/70">
                    {t("tokenMathAvailable")}
                  </span>
                </div>
              </div>

              <div className="mb-1.5 flex items-stretch">
                <div className="flex-[3]" />
                <div className="flex h-5 flex-[9] items-center justify-center rounded-md border border-dashed border-muted-foreground/50 dark:border-muted-foreground/55">
                  <span className="text-[9px] font-medium tracking-wide text-muted-foreground/80 dark:text-muted-foreground/80">
                    9–18 {t("tokenMathWorkingHours")}
                  </span>
                </div>
                <div className="hidden flex-[3] sm:block" />
              </div>

              <div className="flex items-stretch gap-1">
                {/* 6–9 idle */}
                <div className="flex h-14 flex-[3] items-center justify-center rounded-lg border border-dashed border-border bg-muted/30">
                  <span className="hidden text-[10px] text-muted-foreground/40 sm:inline">
                    {t("tokenMathIdle")}
                  </span>
                </div>
                {/* 9–14 Session 1 */}
                <div className="flex h-14 flex-[5] items-center justify-center rounded-lg border border-border bg-muted">
                  <div className="text-center">
                    <div className="text-xs font-medium text-foreground">
                      {t("tokenMathSession")} 1
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      9–14
                    </div>
                  </div>
                </div>
                {/* 14–19 Session 2 */}
                <div className="flex h-14 flex-[5] items-center justify-center rounded-lg border border-border bg-muted">
                  <div className="text-center">
                    <div className="text-xs font-medium text-foreground">
                      {t("tokenMathSession")} 2
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      14–19
                    </div>
                  </div>
                </div>
                {/* 19–21 idle */}
                <div className="hidden h-14 flex-[2] items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 sm:flex" />
              </div>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 text-xs text-muted-foreground/50">
              <div className="h-px flex-1 bg-border" />
              <span className="shrink-0">↓</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            {/* Scenario 2: Start at 6 AM — 3T */}
            <div>
              <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  {t("tokenMathScenario2Label")}
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    {t("tokenMathScenario2Tag")}
                  </span>
                </div>
                <div className="text-sm font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                  3T{" "}
                  <span className="font-normal text-emerald-600/70 dark:text-emerald-400/70">
                    {t("tokenMathAvailable")}
                  </span>
                </div>
              </div>

              <div className="mb-1.5 flex items-stretch">
                <div className="flex-[3]" />
                <div className="flex h-5 flex-[9] items-center justify-center rounded-md border border-dashed border-muted-foreground/50 dark:border-muted-foreground/55">
                  <span className="text-[9px] font-medium tracking-wide text-muted-foreground/80 dark:text-muted-foreground/80">
                    9–18 {t("tokenMathWorkingHours")}
                  </span>
                </div>
                <div className="flex-[3]" />
              </div>

              <div className="flex h-14 items-stretch overflow-hidden rounded-xl border border-emerald-200 shadow-sm dark:border-emerald-500/20 dark:shadow-emerald-500/5">
                {/* 6–11 Session 1 */}
                <div className="flex flex-1 items-center justify-center bg-emerald-50 dark:bg-emerald-500/10">
                  <div className="text-center">
                    <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      {t("tokenMathSession")} 1
                    </div>
                    <div className="text-[10px] text-emerald-600/60 dark:text-emerald-400/60">
                      6–11
                    </div>
                  </div>
                </div>
                <div className="w-px bg-emerald-200 dark:bg-emerald-500/30" />
                {/* 11–16 Session 2 */}
                <div className="flex flex-1 items-center justify-center bg-emerald-50 dark:bg-emerald-500/10">
                  <div className="text-center">
                    <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      {t("tokenMathSession")} 2
                    </div>
                    <div className="text-[10px] text-emerald-600/60 dark:text-emerald-400/60">
                      11–16
                    </div>
                  </div>
                </div>
                <div className="w-px bg-emerald-200 dark:bg-emerald-500/30" />
                {/* 16–21 Session 3 */}
                <div className="flex flex-1 items-center justify-center bg-emerald-50 dark:bg-emerald-500/10">
                  <div className="text-center">
                    <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      {t("tokenMathSession")} 3
                    </div>
                    <div className="text-[10px] text-emerald-600/60 dark:text-emerald-400/60">
                      16–21
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Punchline */}
          <div className="mt-10 text-center">
            <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
              {t("tokenMathPunchline")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("tokenMathPunchlineDetail")}
            </p>
          </div>
        </div>
      </section>

      {/* Problem / Solution */}
      <section className="border-y border-border bg-muted/30 py-20">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="mb-4 text-center text-3xl font-bold tracking-tight">
            {t("problemTitle")}
          </h2>
          <p className="mx-auto mb-14 max-w-xl text-center text-muted-foreground">
            {t("problemSubtitle")}
            <span className="font-medium text-foreground">{t("problemHighlight")}</span>
          </p>

          <div className="space-y-8">
            {/* Without TokFresh */}
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <XCircle className="h-4 w-4 text-red-500" />
                {t("withoutTokFresh")}
              </div>

              <div className="flex items-stretch gap-2.5">
                <div className="flex h-[4.5rem] flex-[5] items-center justify-center rounded-xl border border-border bg-muted">
                  <div className="text-center">
                    <div className="text-xs font-medium text-foreground">
                      {t("session")}
                    </div>
                    <div className="mt-0.5 text-[10px] text-muted-foreground">
                      {t("limitReached")}
                    </div>
                  </div>
                </div>

                <div className="flex h-[4.5rem] shrink-0 flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 px-5 dark:border-red-500/20 dark:bg-red-950/40">
                  <span className="text-base leading-none">⏳</span>
                  <span className="mt-1 text-[9px] font-medium text-red-600 dark:text-red-400">
                    {t("wait")}
                  </span>
                </div>

                <div className="flex h-[4.5rem] flex-[3] items-center justify-center rounded-xl border border-dashed border-border bg-muted/50">
                  <span className="text-[10px] text-muted-foreground">
                    {t("restOfWork")}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-xs text-red-600/80 dark:text-red-400/80">
                {t("withoutDescription")}
              </p>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 text-xs text-muted-foreground/50">
              <div className="h-px flex-1 bg-border" />
              <span className="shrink-0">{t("sameWork")}</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            {/* With TokFresh */}
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-medium">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                {t("withTokFresh")}
              </div>

              <div className="flex h-[4.5rem] items-stretch overflow-hidden rounded-xl border border-emerald-200 shadow-sm dark:border-emerald-500/20 dark:shadow-emerald-500/5">
                <div className="flex flex-1 items-center justify-center bg-emerald-50 dark:bg-emerald-500/10">
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    {t("session1")}
                  </span>
                </div>
                <div className="flex w-12 shrink-0 flex-col items-center justify-center bg-emerald-100 dark:bg-emerald-500/25 dark:shadow-[0_0_16px_rgba(16,185,129,0.3)]">
                  <span className="text-sm font-bold leading-none text-emerald-700 dark:text-emerald-300">
                    ↻
                  </span>
                  <span className="mt-0.5 text-[8px] font-medium text-emerald-600/60 dark:text-emerald-400/60">
                    {t("refresh")}
                  </span>
                </div>
                <div className="flex flex-1 items-center justify-center bg-emerald-50 dark:bg-emerald-500/10">
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    {t("session2")}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-xs text-muted-foreground">
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  {t("withHighlight")}
                </span>{" "}
                {t("withDescription")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-4 text-center text-3xl font-bold tracking-tight">
            {t("featuresTitle")}
          </h2>
          <p className="mx-auto mb-12 max-w-2xl text-center text-muted-foreground">
            {t("featuresSubtitle")}
          </p>

          <div className="grid gap-8 md:grid-cols-3">
            <Card>
              <CardHeader>
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Zap className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-lg">{t("feature1Title")}</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                {t("feature1Description")}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <DollarSign className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-lg">{t("feature2Title")}</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                {t("feature2Description")}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-lg">{t("feature3Title")}</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                {t("feature3Description")}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-border bg-muted/30 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-4 text-center text-3xl font-bold tracking-tight">
            {t("howTitle")}
          </h2>
          <p className="mx-auto mb-12 max-w-2xl text-center text-muted-foreground">
            {t("howSubtitle")}
          </p>

          <div className="grid gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                1
              </div>
              <div className="mb-2 flex items-center justify-center gap-2">
                <Link2 className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold">{t("how1Title")}</h3>
              </div>
              <p className="text-sm text-muted-foreground">{t("how1Description")}</p>
            </div>

            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                2
              </div>
              <div className="mb-2 flex items-center justify-center gap-2">
                <CalendarClock className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold">{t("how2Title")}</h3>
              </div>
              <p className="text-sm text-muted-foreground">{t("how2Description")}</p>
            </div>

            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                3
              </div>
              <div className="mb-2 flex items-center justify-center gap-2">
                <Cloud className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold">{t("how3Title")}</h3>
              </div>
              <p className="text-sm text-muted-foreground">{t("how3Description")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CtaSection trackingRef="cta_home" />

      {/* Recent Updates */}
      {recentPosts.length > 0 && (
        <section className="border-t border-border py-20">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">
              {tPosts("recentUpdates")}
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
              {recentPosts.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
            <div className="mt-10 text-center">
              <Button asChild variant="outline">
                <Link href="/posts">
                  {tPosts("viewAll")}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="border-t border-border bg-muted/30 py-20">
        <div className="mx-auto max-w-2xl px-6">
          <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">
            {t("faqTitle")}
          </h2>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="change-schedule">
              <AccordionTrigger>{t("faq1Question")}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("faq1Answer")}
                <a
                  href="https://dash.cloudflare.com/?to=/:account/workers-and-pages"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline underline-offset-4 transition-colors hover:text-foreground"
                >
                  {t("faq1Link")}
                </a>
                .
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="delete-worker">
              <AccordionTrigger>{t("faq2Question")}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("faq2Answer1")}
                <a
                  href="https://dash.cloudflare.com/?to=/:account/workers-and-pages"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline underline-offset-4 transition-colors hover:text-foreground"
                >
                  {t("faq2Link")}
                </a>
                {t("faq2Answer2")}
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">
                  {t("faq2Code")}
                </code>
                {t("faq2Answer3")}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="multi-account">
              <AccordionTrigger>{t("faqMultiAccountQuestion")}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("faqMultiAccountAnswer")}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="how-it-works">
              <AccordionTrigger>{t("faq3Question")}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("faq3Answer")}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="account-safety">
              <AccordionTrigger>{t("faq4Question")}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("faq4Answer1")}
                <a
                  href="https://github.com/stevejkang/tokfresh"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline underline-offset-4 transition-colors hover:text-foreground"
                >
                  {t("faq4Link")}
                </a>
                {t("faq4Answer2")}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="verify-safety">
              <AccordionTrigger>{t("faq8Question")}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("faq8Answer1")}
                <a
                  href="https://github.com/stevejkang/tokfresh"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline underline-offset-4 transition-colors hover:text-foreground"
                >
                  {t("faq8Link")}
                </a>
                {t("faq8Answer2")}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="tos-ban">
              <AccordionTrigger>{t("faq5Question")}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("faq5Answer")}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="cost">
              <AccordionTrigger>{t("faq6Question")}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("faq6Answer")}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="turn-off">
              <AccordionTrigger>{t("faq7Question")}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("faq7Answer")}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="who-runs">
              <AccordionTrigger>{t("faq9Question")}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("faq9Answer1")}
                <a
                  href="https://github.com/stevejkang"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline underline-offset-4 transition-colors hover:text-foreground"
                >
                  {t("faq9DevLink")}
                </a>
                {t("faq9Answer2")}
                <a
                  href="https://github.com/stevejkang/tokfresh"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline underline-offset-4 transition-colors hover:text-foreground"
                >
                  {t("faq9Link")}
                </a>
                {t("faq9Answer3")}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="report-issue">
              <AccordionTrigger>{t("faq10Question")}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {t("faq10Answer1")}
                <a
                  href="https://github.com/stevejkang/tokfresh/issues/new/choose"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline underline-offset-4 transition-colors hover:text-foreground"
                >
                  {t("faq10Link")}
                </a>
                {t("faq10Answer2")}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Footer */}
      <SiteFooter />
    </div>
  );
}
