"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useLocale } from "next-intl";
import { X } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

// Any close (X / Esc / outside click / timeout / accept) silences the pill
// for the rest of the browser session only.
const SESSION_KEY = "tokfresh_locale_suggestion_seen";
const APPEAR_DELAY_MS = 1200;
const AUTO_CLOSE_MS = 10_000;
const EXIT_MS = 250;
const GAP_BELOW_HEADER_PX = 6;

type SuggestedLocale = "ko";
type CloseReason = "dismiss" | "escape" | "outside" | "timeout";

// Copy is shown in the *suggested* language, so it can't come from the
// current locale's message bundle.
const COPY: Record<
  SuggestedLocale,
  { flag: string; title: string; description: string; cta: string; dismiss: string }
> = {
  ko: {
    flag: "🇰🇷",
    title: "한국에서 접속하셨나요?",
    description: "TokFresh를 한국어로 볼 수 있어요",
    cta: "한국어로 보기",
    dismiss: "닫기",
  },
};

// Client-side region inference without a network call: the IANA time zone
// reflects the OS region setting, and navigator.languages backs it up for
// Korean speakers abroad. No IP lookup, no third-party request.
function detectSuggestedLocale(): SuggestedLocale | null {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (timeZone === "Asia/Seoul") return "ko";

  const languages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  if (languages[0]?.toLowerCase().startsWith("ko")) return "ko";

  return null;
}

export function LocaleSuggestionPill() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [suggested, setSuggested] = useState<SuggestedLocale | null>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [top, setTop] = useState(GAP_BELOW_HEADER_PX);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) !== null) return;

    const target = detectSuggestedLocale();
    if (!target || target === locale) return;

    const timer = setTimeout(() => {
      setSuggested(target);
      setVisible(true);
      trackEvent({ action: "locale_suggestion_shown", params: { target } });
    }, APPEAR_DELAY_MS);
    return () => clearTimeout(timer);
  }, [locale]);

  const close = useCallback(
    (reason: CloseReason) => {
      if (!suggested) return;
      sessionStorage.setItem(SESSION_KEY, "1");
      setVisible(false);
      setTimeout(() => setSuggested(null), EXIT_MS);
      trackEvent({
        action: "locale_suggestion_closed",
        params: { target: suggested, reason },
      });
    },
    [suggested],
  );

  // Sit just below the sticky site header (whose offset changes while the
  // announcement banner scrolls away), falling back to the viewport top.
  useEffect(() => {
    if (!suggested) return;
    const update = () => {
      const header = document.querySelector("nav.sticky");
      const bottom = header ? Math.max(header.getBoundingClientRect().bottom, 0) : 0;
      setTop(bottom + GAP_BELOW_HEADER_PX);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [suggested]);

  // Auto-close, paused while the user hovers or focuses the pill.
  useEffect(() => {
    if (!visible || paused) return;
    const timer = setTimeout(() => close("timeout"), AUTO_CLOSE_MS);
    return () => clearTimeout(timer);
  }, [visible, paused, close]);

  // Outside click and Escape.
  useEffect(() => {
    if (!visible) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close("outside");
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close("escape");
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [visible, close]);

  if (!suggested) return null;

  const copy = COPY[suggested];

  const accept = () => {
    sessionStorage.setItem(SESSION_KEY, "1");
    trackEvent({ action: "locale_suggestion_accepted", params: { target: suggested } });
    router.replace(pathname, { locale: suggested });
  };

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[60] flex justify-center px-4"
      style={{ top }}
    >
      <div
        ref={rootRef}
        role="dialog"
        aria-live="polite"
        aria-label={copy.title}
        lang={suggested}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        // Enter from fully above the viewport so it visibly drops into place.
        style={{ "--tw-enter-translate-y": `calc(-${top}px - 100%)` } as CSSProperties}
        className={cn(
          "group pointer-events-auto max-w-full fill-mode-forwards",
          visible
            ? "animate-in fade-in duration-700 ease-[cubic-bezier(0.34,1.3,0.64,1)]"
            : "animate-out fade-out slide-out-to-top-6 duration-250 ease-in",
        )}
      >
        {/* Always light, even on the dark site, so it reads as floating above the page.
            Outer hairline + inner ring mirrors the 1Password double border. */}
        <div className="rounded-full border border-black/10 bg-white p-[3px] shadow-2xl shadow-black/60">
          <div className="flex items-center gap-2 rounded-full p-1 sm:gap-3 ring-1 ring-black/10">
            <span
              aria-hidden
              className="flex size-10 shrink-0 items-center justify-center rounded-full border border-black/10 bg-zinc-100 text-lg"
            >
              {copy.flag}
            </span>
            <div className="min-w-0 sm:pr-2">
              <p className="truncate text-[15px]/5 font-semibold text-zinc-950">
                {copy.title}
              </p>
              <p className="hidden truncate text-xs/5 text-zinc-500 min-[380px]:block sm:text-sm/5">
                {copy.description}
              </p>
            </div>
            <button
              onClick={accept}
              className="h-10 shrink-0 rounded-full bg-zinc-950 px-4 sm:px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-zinc-950/30"
            >
              {copy.cta}
            </button>
            <button
              onClick={() => close("dismiss")}
              aria-label={copy.dismiss}
              className="-ml-3 flex h-10 w-0 shrink-0 items-center justify-center overflow-hidden rounded-full text-zinc-500 opacity-0 transition-all duration-200 hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-zinc-950/30 group-hover:ml-0 group-hover:w-10 group-hover:opacity-100 group-focus-within:ml-0 group-focus-within:w-10 group-focus-within:opacity-100 [@media(hover:none)]:ml-0 [@media(hover:none)]:w-10 [@media(hover:none)]:opacity-100"
            >
              <X className="size-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
