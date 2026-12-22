import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowClockwiseIcon,
  ArrowUpRightIcon,
  CaretDownIcon,
  CheckIcon,
  CircleHalfIcon,
  CornersInIcon,
  CornersOutIcon,
  CubeIcon,
  DeviceMobileIcon,
  DeviceTabletIcon,
  KeyboardIcon,
  MagnifyingGlassIcon,
  MonitorIcon,
  MoonIcon,
  SunIcon,
} from "@phosphor-icons/react";

interface ShowcaseSlide {
  id: string;
  title: string;
  src: string;
  alt: string;
}

const CRAFTUI_SLIDES: ShowcaseSlide[] = [
  {
    id: "charts-ai-analyst",
    title: "AI Analyst & SQL Charts",
    src: "/showcase/charts-ai-analyst.avif",
    alt: "AI analyst SQL and chart card component thumbnail",
  },
  {
    id: "charts-usage-dashboard",
    title: "Usage & Budget Dashboard",
    src: "/showcase/charts-usage-dashboard.avif",
    alt: "Cloud usage and budget forecast dashboard thumbnail",
  },
  {
    id: "hero-data-analyst",
    title: "Data Analyst Hero Section",
    src: "/showcase/hero-data-analyst.avif",
    alt: "Data analyst marketing hero section thumbnail",
  },
  {
    id: "features-dev-tool",
    title: "Developer Tool Features",
    src: "/showcase/features-dev-tool.avif",
    alt: "Developer tool features section thumbnail",
  },
  {
    id: "settings-security",
    title: "Account Security Settings",
    src: "/showcase/settings-security.avif",
    alt: "Account security settings dashboard thumbnail",
  },
  {
    id: "settings-billing",
    title: "Billing & Invoice Table",
    src: "/showcase/settings-billing.avif",
    alt: "Billing settings and invoice table thumbnail",
  },
  {
    id: "forms-onboarding",
    title: "Multi-Step Onboarding",
    src: "/showcase/forms-onboarding.avif",
    alt: "Multi-step onboarding form wizard thumbnail",
  },
  {
    id: "gallery-image-sphere",
    title: "3D Image Sphere Gallery",
    src: "/showcase/gallery-image-sphere.avif",
    alt: "3D spherical image gallery component thumbnail",
  },
];

// 8 unique slides wrap cleanly off-screen at ±4
const RING_SLIDES = CRAFTUI_SLIDES;
const TOTAL = RING_SLIDES.length;
const ANGLE_STEP_DEG = 34;

type MotionMode = "intro_wait" | "idle" | "dragging" | "coasting" | "snapping";

const TARGET_DIGITS = [1, 3, 9] as const;

function useAnimatedAssetCount(hasStarted: boolean) {
  const [digits, setDigits] = useState<[number, number, number]>([0, 0, 0]);
  const [flickerMask, setFlickerMask] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);

  useEffect(() => {
    if (!hasStarted) return;

    const timers: number[] = [];
    // Step durations chosen so all 3 digits count 0 -> target without skipping
    // and finish around ~550ms with a quick flicker on each tick
    const stepDurations = [260, 145, 58] as const;

    TARGET_DIGITS.forEach((target, idx) => {
      for (let value = 1; value <= target; value++) {
        const delay = value * stepDurations[idx];
        const flickerTimer = window.setTimeout(() => {
          setFlickerMask((prev) => {
            const next: [boolean, boolean, boolean] = [...prev];
            next[idx] = true;
            return next;
          });
        }, Math.max(0, delay - 24));

        const stepTimer = window.setTimeout(() => {
          setDigits((prev) => {
            const next: [number, number, number] = [...prev];
            next[idx] = value;
            return next;
          });
          setFlickerMask((prev) => {
            const next: [boolean, boolean, boolean] = [...prev];
            next[idx] = false;
            return next;
          });
        }, delay);

        timers.push(flickerTimer, stepTimer);
      }
    });

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [hasStarted]);

  return { digits, flickerMask };
}

function useInViewOnce(
  ref: React.RefObject<HTMLElement | null>,
  threshold = 0.35,
) {
  const hasTriggeredRef = useRef(false);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasTriggeredRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (hasTriggeredRef.current) return;
        if (entries.some((entry) => entry.isIntersecting)) {
          hasTriggeredRef.current = true;
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, threshold]);

  return hasStarted;
}

interface LineMetrics {
  width: number;
  height: number;
  baselineY: number;
  fontSize: number;
  fontWeight: string;
  letterSpacing: string;
  isSingleLine: boolean;
}

function WaveRevealLine({
  children,
  svgContent,
  hasStarted,
  delayMs = 0,
}: {
  children: React.ReactNode;
  svgContent: React.ReactNode;
  hasStarted: boolean;
  delayMs?: number;
}) {
  const rawId = useId();
  const pathId = `wave-path-${rawId.replace(/:/g, "")}`;
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const measureRef = useRef<HTMLSpanElement | null>(null);
  const strutRef = useRef<HTMLSpanElement | null>(null);
  const fallbackRef = useRef<HTMLSpanElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const textRef = useRef<SVGTextElement | null>(null);

  const [metrics, setMetrics] = useState<LineMetrics>({
    width: 1100,
    height: 56,
    baselineY: 44,
    fontSize: 50,
    fontWeight: "400",
    letterSpacing: "-0.03em",
    isSingleLine: true,
  });

  useLayoutEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    const strut = strutRef.current;
    if (!container || !measure || !strut) return;

    const update = () => {
      const contRect = container.getBoundingClientRect();
      const lineRect = measure.getBoundingClientRect();
      const strutRect = strut.getBoundingClientRect();
      if (contRect.width <= 0 || contRect.height <= 0) return;

      const cs = window.getComputedStyle(measure);
      const fontSize = parseFloat(cs.fontSize) || 40;
      const isSingleLine = lineRect.height <= fontSize * 1.45;
      const baselineY = Math.max(
        fontSize * 0.72,
        strutRect.top - contRect.top,
      );

      setMetrics({
        width: Math.ceil(contRect.width),
        height: Math.ceil(contRect.height),
        baselineY,
        fontSize,
        fontWeight: cs.fontWeight || "400",
        letterSpacing: cs.letterSpacing || "-0.03em",
        isSingleLine,
      });
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!metrics.isSingleLine) {
      const el = fallbackRef.current;
      if (!el || !hasStarted) return;
      if (prefersReducedMotion) {
        el.style.transform = "translate3d(0, 0, 0)";
        el.style.opacity = "1";
        return;
      }
      const timer = window.setTimeout(() => {
        el.style.transform = "translate3d(0, 0, 0)";
        el.style.opacity = "1";
      }, delayMs);
      return () => window.clearTimeout(timer);
    }

    const pathEl = pathRef.current;
    const textEl = textRef.current;
    if (!pathEl || !textEl) return;

    const { width, height, baselineY } = metrics;
    const padX = 80;
    const startY = baselineY + height * 1.15;
    const flatD = (y: number) =>
      `M ${-padX},${y.toFixed(2)} Q ${(width / 2).toFixed(2)},${y.toFixed(2)} ${(width + padX).toFixed(2)},${y.toFixed(2)}`;

    if (!hasStarted) {
      pathEl.setAttribute("d", flatD(startY));
      textEl.style.opacity = "0";
      return;
    }

    if (prefersReducedMotion) {
      pathEl.setAttribute("d", flatD(baselineY));
      textEl.style.opacity = "1";
      return;
    }

    const durationMs = 960;
    const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
    let rafId = 0;
    let delayTimer = 0;
    let startTime = 0;

    const tick = (now: number) => {
      if (!startTime) startTime = now;
      const t = Math.min(1, (now - startTime) / durationMs);

      // Center arrives faster (in 46% of duration); sides travel slower across full 100%
      const pCenter = easeOutCubic(Math.min(1, t / 0.46));
      const pSide = easeOutCubic(t);

      const yCenter = baselineY + (startY - baselineY) * (1 - pCenter);
      const ySide = baselineY + (startY - baselineY) * (1 - pSide);
      // Quadratic Bezier control point so curve midpoint B_y(0.5) equals yCenter
      const yCtrl = 2 * yCenter - ySide;

      pathEl.setAttribute(
        "d",
        `M ${-padX},${ySide.toFixed(2)} Q ${(width / 2).toFixed(2)},${yCtrl.toFixed(2)} ${(width + padX).toFixed(2)},${ySide.toFixed(2)}`,
      );
      textEl.style.opacity = Math.min(1, t * 2.6).toFixed(3);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        pathEl.setAttribute("d", flatD(baselineY));
        textEl.style.opacity = "1";
      }
    };

    delayTimer = window.setTimeout(() => {
      rafId = requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(delayTimer);
      cancelAnimationFrame(rafId);
    };
  }, [hasStarted, delayMs, metrics]);

  return (
    <span
      ref={containerRef}
      className="relative block w-full overflow-hidden py-[0.06em] -my-[0.06em]"
    >
      {/* Hidden native span defines responsive line height, font metrics, and baseline */}
      <span
        ref={measureRef}
        aria-hidden={metrics.isSingleLine}
        className={`inline-block ${
          metrics.isSingleLine ? "pointer-events-none select-none opacity-0" : ""
        }`}
      >
        {!metrics.isSingleLine ? (
          <span
            ref={fallbackRef}
            className="inline-block transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: "translate3d(0, 110%, 0)",
              opacity: 0,
            }}
          >
            {children}
          </span>
        ) : (
          children
        )}
        <span ref={strutRef} className="inline-block h-0 w-0 align-baseline" />
      </span>

      {metrics.isSingleLine && (
        <svg
          width={metrics.width}
          height={metrics.height}
          viewBox={`0 0 ${metrics.width} ${metrics.height}`}
          className="pointer-events-auto absolute inset-0 h-full w-full overflow-hidden select-text"
        >
          <defs>
            <path
              ref={pathRef}
              id={pathId}
              d={`M -80,${(metrics.baselineY + metrics.height * 1.15).toFixed(2)} Q ${(metrics.width / 2).toFixed(2)},${(metrics.baselineY + metrics.height * 1.15).toFixed(2)} ${(metrics.width + 80).toFixed(2)},${(metrics.baselineY + metrics.height * 1.15).toFixed(2)}`}
            />
          </defs>
          <text
            ref={textRef}
            fill="currentColor"
            style={{
              fontFamily: "'Geist Sans', system-ui, sans-serif",
              fontSize: `${metrics.fontSize}px`,
              fontWeight: metrics.fontWeight,
              letterSpacing: metrics.letterSpacing,
              opacity: 0,
            }}
          >
            <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
              {svgContent}
            </textPath>
          </text>
        </svg>
      )}
    </span>
  );
}

function AnimatedEditorialStatement() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const hasTriggeredRef = useRef(false);
  const [hasStarted, setHasStarted] = useState(false);
  const { digits, flickerMask } = useAnimatedAssetCount(hasStarted);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || hasTriggeredRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (hasTriggeredRef.current) return;
        if (entries.some((entry) => entry.isIntersecting)) {
          hasTriggeredRef.current = true;
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35, rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const htmlCount = (
    <span className="font-medium tabular-nums text-blue-600">
      {digits[0]}
      {digits[1]}
      {digits[2]}+
    </span>
  );

  const svgCount = (
    <tspan
      fontWeight={500}
      className="fill-blue-600"
      style={{ fontVariantNumeric: "tabular-nums" }}
    >
      <tspan fillOpacity={flickerMask[0] ? 0.35 : 1}>{digits[0]}</tspan>
      <tspan fillOpacity={flickerMask[1] ? 0.35 : 1}>{digits[1]}</tspan>
      <tspan fillOpacity={flickerMask[2] ? 0.35 : 1}>{digits[2]}</tspan>+
    </tspan>
  );

  return (
    <section
      ref={sectionRef}
      className="relative z-10 mx-auto w-full max-w-[1380px] px-6 py-24 text-center sm:py-32"
    >
      <p className="mx-auto text-4xl leading-[1.12] font-medium tracking-[-0.03em] text-zinc-950 sm:text-[42px] md:text-[44px] lg:text-[46px] xl:text-[56px]">
        <WaveRevealLine
          hasStarted={hasStarted}
          delayMs={0}
          svgContent={
            <>
              A Growing collection of {svgCount} assets
            </>
          }
        >
          A Growing collection of {htmlCount} assets
        </WaveRevealLine>
        <WaveRevealLine
          hasStarted={hasStarted}
          delayMs={85}
          svgContent="for building Great looking websites,"
        >
          for building Great looking websites,
        </WaveRevealLine>
        <WaveRevealLine
          hasStarted={hasStarted}
          delayMs={170}
          svgContent="without spending hours getting every detail right."
        >
          without spending hours getting every detail right.
        </WaveRevealLine>
      </p>
    </section>
  );
}

type ShowcaseTabKey = "sections" | "blocks" | "illustrations";

const SHOWCASE_TAB_ORDER: ShowcaseTabKey[] = [
  "sections",
  "blocks",
  "illustrations",
];

const SHOWCASE_TAB_DATA: Record<
  ShowcaseTabKey,
  { label: string; items: ShowcaseSlide[] }
> = {
  sections: {
    label: "Sections",
    items: [
      CRAFTUI_SLIDES[2],
      CRAFTUI_SLIDES[3],
      CRAFTUI_SLIDES[0],
      CRAFTUI_SLIDES[1],
      CRAFTUI_SLIDES[6],
      CRAFTUI_SLIDES[7],
    ],
  },
  blocks: {
    label: "Blocks",
    items: [
      CRAFTUI_SLIDES[4],
      CRAFTUI_SLIDES[5],
      CRAFTUI_SLIDES[1],
      CRAFTUI_SLIDES[6],
      CRAFTUI_SLIDES[0],
      CRAFTUI_SLIDES[3],
    ],
  },
  illustrations: {
    label: "illustrations",
    items: [
      CRAFTUI_SLIDES[7],
      CRAFTUI_SLIDES[0],
      CRAFTUI_SLIDES[2],
      CRAFTUI_SLIDES[3],
      CRAFTUI_SLIDES[4],
      CRAFTUI_SLIDES[5],
    ],
  },
};

function ShowcaseGridCard({
  idx,
  targetTab,
}: {
  idx: number;
  targetTab: ShowcaseTabKey;
}) {
  const [displayedTab, setDisplayedTab] = useState<ShowcaseTabKey>(targetTab);
  const [prevTab, setPrevTab] = useState<ShowcaseTabKey | null>(null);
  const displayedTabRef = useRef<ShowcaseTabKey>(targetTab);
  const [phase, setPhase] = useState<"idle" | "exiting" | "entering">("idle");

  useEffect(() => {
    if (targetTab === displayedTabRef.current) return;

    const liftStartMs = idx * 35;
    const swapAtMs = 425 + idx * 45;
    const dropAtMs = 700 + idx * 35;

    let settleTimer = 0;

    const liftTimer = window.setTimeout(() => {
      setPhase("exiting");
    }, liftStartMs);

    const swapTimer = window.setTimeout(() => {
      setPrevTab(displayedTabRef.current);
      displayedTabRef.current = targetTab;
      setDisplayedTab(targetTab);
    }, swapAtMs);

    const dropTimer = window.setTimeout(() => {
      setPrevTab(null);
      setPhase("entering");
      settleTimer = window.setTimeout(() => {
        setPhase("idle");
      }, 200);
    }, dropAtMs);

    return () => {
      window.clearTimeout(liftTimer);
      window.clearTimeout(swapTimer);
      window.clearTimeout(dropTimer);
      window.clearTimeout(settleTimer);
    };
  }, [targetTab, idx]);

  const item = SHOWCASE_TAB_DATA[displayedTab].items[idx];
  const prevItem = prevTab ? SHOWCASE_TAB_DATA[prevTab].items[idx] : null;

  return (
    <div
      className="group relative z-0 cursor-pointer hover:z-20"
      style={
        phase === "exiting"
          ? {
              animation:
                "showcase-grid-exit 250ms cubic-bezier(0.22, 1, 0.36, 1) both",
            }
          : phase === "entering"
            ? {
                animation:
                  "showcase-grid-enter 200ms cubic-bezier(0.22, 1, 0.36, 1) both",
              }
            : undefined
      }
    >
      <div className="relative scale-100 overflow-hidden rounded-[0px] bg-zinc-950 transition-[border-radius,scale] duration-300 ease-out group-hover:scale-[1.05] group-hover:rounded-[160px]">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-950">
          {prevItem && (
            <img
              src={prevItem.src}
              alt={prevItem.alt}
              className="h-full w-full object-cover"
              draggable={false}
            />
          )}
          <img
            key={displayedTab}
            src={item.src}
            alt={item.alt}
            className={`${prevItem ? "absolute inset-0" : ""} h-full w-full object-cover`}
            style={
              prevItem
                ? { animation: "showcase-crossfade-in 180ms ease-out both" }
                : undefined
            }
            draggable={false}
          />
        </div>

        {/* Solid black bar below image with centered title */}
        <div className="flex items-center justify-center bg-zinc-950 px-4 py-2.5 text-center">
          <span
            key={displayedTab}
            className="truncate text-sm font-medium tracking-[-0.01em] text-white"
            style={
              prevItem
                ? { animation: "showcase-crossfade-in 180ms ease-out both" }
                : undefined
            }
          >
            {item.title}
          </span>
        </div>
      </div>
    </div>
  );
}

function ShowcaseTabsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeTab, setActiveTab] = useState<ShowcaseTabKey>("sections");
  const [isPaused, setIsPaused] = useState(false);
  const [hasEnteredView, setHasEnteredView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasEnteredView || isPaused) return;
    const timer = window.setTimeout(() => {
      setActiveTab((prev) => {
        const idx = SHOWCASE_TAB_ORDER.indexOf(prev);
        return SHOWCASE_TAB_ORDER[(idx + 1) % SHOWCASE_TAB_ORDER.length];
      });
    }, 5200);
    return () => window.clearTimeout(timer);
  }, [hasEnteredView, isPaused, activeTab]);

  const renderTabButton = (key: ShowcaseTabKey) => {
    const isActive = activeTab === key;
    return (
      <button
        type="button"
        onClick={() => setActiveTab(key)}
        aria-pressed={isActive}
        className={`relative inline-flex cursor-pointer items-center justify-center px-4 py-1 align-baseline transition-[background-color,color,border-radius] duration-350 ease-out sm:px-6 sm:py-1.5 ${
          isActive
            ? "rounded-[48px] bg-blue-600 text-white"
            : "rounded-[0px] bg-zinc-200/75 text-zinc-950"
        }`}
      >
        <span>{SHOWCASE_TAB_DATA[key].label}</span>
      </button>
    );
  };

  const renderWaveToken = (
    node: React.ReactNode,
    distFromCenter: number,
  ) => {
    const durationMs = Math.round(460 + distFromCenter * 480);
    const delayMs = Math.round(distFromCenter * 55);
    return (
      <span className="inline-block overflow-hidden py-[0.08em] -my-[0.08em] align-baseline">
        <span
          className="inline-block"
          style={{
            transform: hasEnteredView
              ? "translate3d(0, 0%, 0)"
              : "translate3d(0, 115%, 0)",
            opacity: hasEnteredView ? 1 : 0,
            transitionProperty: "transform, opacity",
            transitionDuration: `${durationMs}ms, ${Math.round(durationMs * 0.75)}ms`,
            transitionDelay: `${delayMs}ms, ${delayMs}ms`,
            transitionTimingFunction:
              "cubic-bezier(0.22, 1, 0.36, 1), ease-out",
          }}
        >
          {node}
        </span>
      </span>
    );
  };

  return (
    <section
      ref={sectionRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative z-10 mx-auto w-full max-w-[1380px] px-6 pt-6 pb-28 sm:pt-10 sm:pb-36"
    >
      {/* Title acting as Auto-Switching Tabview */}
      <h2 className="text-center text-4xl leading-[1.45] font-medium tracking-[-0.03em] text-zinc-950 sm:text-[42px] md:text-[44px] lg:text-[46px] xl:text-[56px]">
        {renderWaveToken(renderTabButton("sections"), 0.85)}
        {renderWaveToken(<span>, </span>, 0.45)}
        {renderWaveToken(renderTabButton("blocks"), 0.05)}
        {renderWaveToken(<span> and </span>, 0.35)}
        {renderWaveToken(renderTabButton("illustrations"), 0.75)}
        {renderWaveToken(<span>...</span>, 1)}
      </h2>

      {/* 3x2 Grid for the Active Tab */}
      <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((idx) => (
          <ShowcaseGridCard key={idx} idx={idx} targetTab={activeTab} />
        ))}
      </div>

      {/* Bottom-right View all link */}
      <div className="mt-6 flex justify-end">
        <a
          href={`#${activeTab}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium tracking-[-0.01em] text-zinc-950"
        >
          <span>View all</span>
          <ArrowUpRightIcon size={15} weight="bold" />
        </a>
      </div>
    </section>
  );
}

type PreviewDevice = "desktop" | "tablet" | "mobile";

const PREVIEW_DEVICE_WIDTH: Record<PreviewDevice, string> = {
  desktop: "100%",
  tablet: "768px",
  mobile: "375px",
};

function TurtleIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 14c0-4.4 3.6-8 8-8s7 3.6 7 8H4Z" />
      <path d="M19 13h2.2a1.3 1.3 0 0 1 1.3 1.3v.2a1.5 1.5 0 0 1-1.5 1.5H19" />
      <path d="M7 14v3M16 14v3M12 6v8M7.5 10.5h9" />
    </svg>
  );
}

function SeeForYourselfSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const hasTitleStarted = useInViewOnce(sectionRef, 0.25);
  const [windowTheme, setWindowTheme] = useState<"light" | "dark">("dark");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [keyboardHints, setKeyboardHints] = useState(false);
  const [device, setDevice] = useState<PreviewDevice>("desktop");
  const [refreshKey, setRefreshKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [previewTab, setPreviewTab] = useState<"overview" | "analytics">(
    "overview",
  );

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  const handleRefresh = () => {
    setRefreshKey((k) => k + 1);
    setIsRefreshing(true);
    window.setTimeout(() => setIsRefreshing(false), 380);
  };

  const isDark = windowTheme === "dark";
  const isMobileFrame = device === "mobile";
  const motionClass = reducedMotion
    ? "transition-none"
    : "transition-all duration-300 ease-out";

  const actionBtnClass = (isActive = false) =>
    `inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[0px] transition-[background-color,color,border-radius] duration-200 ease-out hover:rounded-[16px] ${
      isActive
        ? "bg-white/14 text-white"
        : "text-zinc-400 hover:bg-white/[0.08] hover:text-white"
    }`;

  const windowMarkup = (
    <div
      className={`flex flex-col rounded-none bg-black p-1.5 sm:p-2 ${
        isFullscreen
          ? "h-full w-full"
          : "mx-auto mt-10 aspect-[16/9] w-full sm:mt-14"
      }`}
    >
      {/* Black Window Top Bar + Right Action Bar */}
      <div className="flex items-center justify-between px-2.5 pt-1 pb-2.5">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium tracking-[-0.01em] text-zinc-100">
            AI Analyst &amp; SaaS Kit
          </span>
          <span className="bg-blue-600 px-2 py-0.5 text-[10px] font-medium tracking-wider text-white uppercase">
            New
          </span>
        </div>

        {/* Action Bar */}
        <div className="flex items-center gap-1">
          {/* Screen Sizes: Mobile, Tablet, Desktop */}
          <div
            className="flex items-center gap-0.5"
            role="group"
            aria-label="Preview screen size"
          >
            {(
              [
                { key: "mobile", label: "Mobile", Icon: DeviceMobileIcon },
                { key: "tablet", label: "Tablet", Icon: DeviceTabletIcon },
                { key: "desktop", label: "Desktop", Icon: MonitorIcon },
              ] as const
            ).map(({ key, label, Icon }) => {
              const active = device === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDevice(key)}
                  title={label}
                  aria-label={label}
                  aria-pressed={active}
                  className={actionBtnClass(active)}
                >
                  <Icon size={16} weight="regular" />
                </button>
              );
            })}
          </div>

          <span className="mx-1.5 h-4 w-px bg-white/12" aria-hidden="true" />

          {/* Reduced Motion (Turtle), Keyboard, Theme Toggle */}
          <button
            type="button"
            onClick={() => setReducedMotion((r) => !r)}
            aria-pressed={reducedMotion}
            aria-label="Toggle reduced motion"
            title="Reduced motion"
            className={actionBtnClass(reducedMotion)}
          >
            <TurtleIcon size={17} />
          </button>

          <button
            type="button"
            onClick={() => setKeyboardHints((k) => !k)}
            aria-pressed={keyboardHints}
            aria-label="Toggle keyboard hints"
            title="Keyboard shortcuts"
            className={actionBtnClass(keyboardHints)}
          >
            <KeyboardIcon size={16} weight="regular" />
          </button>

          <button
            type="button"
            onClick={() =>
              setWindowTheme((t) => (t === "light" ? "dark" : "light"))
            }
            aria-label={`Switch preview to ${isDark ? "light" : "dark"} theme`}
            title={`Preview theme: ${windowTheme}`}
            className={actionBtnClass(false)}
          >
            {isDark ? (
              <SunIcon size={16} weight="regular" />
            ) : (
              <MoonIcon size={16} weight="regular" />
            )}
          </button>

          <span className="mx-1.5 h-4 w-px bg-white/12" aria-hidden="true" />

          {/* Refresh & Fullscreen */}
          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Refresh preview"
            title="Refresh preview"
            className={actionBtnClass(false)}
          >
            <ArrowClockwiseIcon
              size={16}
              weight="regular"
              className={
                isRefreshing && !reducedMotion
                  ? "rotate-180 transition-transform duration-300"
                  : ""
              }
            />
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            aria-label={isFullscreen ? "Exit full screen" : "Full screen"}
            title={isFullscreen ? "Exit full screen" : "Full screen"}
            className={actionBtnClass(isFullscreen)}
          >
            {isFullscreen ? (
              <CornersInIcon size={16} weight="regular" />
            ) : (
              <CornersOutIcon size={16} weight="regular" />
            )}
          </button>
        </div>
      </div>

      {/* Inner Framed Content Stage (0 radius, no inner padding, no borders) */}
      <div className="flex min-h-0 flex-1 items-stretch justify-center overflow-auto rounded-none bg-black">
        <div
          key={refreshKey}
          className={`mx-auto flex w-full flex-col ${
            reducedMotion ? "" : "transition-[max-width] duration-300 ease-out"
          } ${
            isDark
              ? "bg-zinc-950 text-zinc-100"
              : "bg-white text-zinc-950"
          }`}
          style={{
            maxWidth: PREVIEW_DEVICE_WIDTH[device],
            animation: reducedMotion
              ? "none"
              : "showcase-crossfade-in 240ms ease-out both",
          }}
        >
          {/* Previewed Component Header */}
          <div className="flex items-center justify-between px-5 py-3.5">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center bg-blue-600 text-white">
                <CubeIcon size={12} weight="fill" />
              </span>
              <span className="text-sm font-medium tracking-[-0.02em]">
                Acme Cloud
              </span>
            </div>

            <div className="flex items-center gap-1">
              {(["overview", "analytics"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPreviewTab(tab)}
                  className={`cursor-pointer px-2.5 py-1 text-xs font-medium capitalize ${motionClass} ${
                    previewTab === tab
                      ? isDark
                        ? "bg-white text-zinc-950"
                        : "bg-zinc-950 text-white"
                      : isDark
                        ? "text-zinc-400 hover:text-white"
                        : "text-zinc-500 hover:text-zinc-950"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Previewed Component Body */}
          <div className={isMobileFrame ? "p-5" : "p-8 sm:p-10"}>
            <div className="inline-flex items-center gap-2 bg-blue-600/10 px-2.5 py-1 text-[11px] font-medium tracking-[-0.01em] text-blue-500">
              <span
                className={`h-1.5 w-1.5 bg-blue-600 ${
                  reducedMotion ? "" : "animate-pulse"
                }`}
              />
              Live {device} preview · {windowTheme}
            </div>

            <h3
              className={`mt-4 font-normal tracking-[-0.03em] ${
                isMobileFrame
                  ? "text-2xl leading-[1.15]"
                  : "text-3xl leading-[1.1] sm:text-4xl"
              }`}
            >
              {previewTab === "overview"
                ? "Ship polished interfaces in minutes, not weeks."
                : "Real-time usage and forecast telemetry."}
            </h3>

            <p
              className={`mt-3 max-w-xl text-sm leading-relaxed ${
                isDark ? "text-zinc-400" : "text-zinc-600"
              }`}
            >
              {previewTab === "overview"
                ? "Production-ready sections and interactive blocks built for modern SaaS teams with crisp typography and zero bloat."
                : "Track active seats, API throughput, and conversion lift across every deployment environment."}
            </p>

            {/* Responsive Cards inside Preview */}
            <div
              className={`mt-6 grid gap-3 ${
                isMobileFrame ? "grid-cols-1" : "grid-cols-3"
              }`}
            >
              {(previewTab === "overview"
                ? [
                    { label: "Components", value: "139+" },
                    { label: "Bundle Impact", value: "0 kB" },
                    { label: "Lighthouse", value: "100" },
                  ]
                : [
                    { label: "Requests / min", value: "48.2k" },
                    { label: "P99 Latency", value: "19ms" },
                    { label: "Uptime", value: "99.99%" },
                  ]
              ).map((stat) => (
                <div
                  key={stat.label}
                  className={`p-4 ${motionClass} ${
                    isDark ? "bg-zinc-900/70" : "bg-zinc-100"
                  }`}
                >
                  <div
                    className={`text-xs ${
                      isDark ? "text-zinc-400" : "text-zinc-500"
                    }`}
                  >
                    {stat.label}
                  </div>
                  <div className="mt-1 text-xl font-medium tracking-[-0.02em] tabular-nums">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                className={`cursor-pointer bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 ${motionClass}`}
              >
                Get Started
              </button>
              <button
                type="button"
                className={`cursor-pointer px-4 py-2 text-xs font-medium ${motionClass} ${
                  isDark
                    ? "bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                    : "bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                }`}
              >
                View Source
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      className="relative z-10 mx-auto w-full max-w-[1380px] px-6 pt-4 pb-28 sm:pb-36"
    >
      <h2 className="text-center text-4xl leading-[1.15] font-medium tracking-[-0.03em] text-zinc-950 sm:text-[42px] md:text-[44px] lg:text-[46px] xl:text-[56px]">
        <WaveRevealLine
          hasStarted={hasTitleStarted}
          svgContent="Go ahead, try it yourself..."
        >
          Go ahead, try it yourself...
        </WaveRevealLine>
      </h2>

      {isFullscreen ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950/70 p-3 backdrop-blur-xs sm:p-6">
          {windowMarkup}
        </div>
      ) : (
        windowMarkup
      )}
    </section>
  );
}

const RECENTLY_ADDED_ITEMS: ShowcaseSlide[] = [
  {
    id: "rec-1",
    title: "Editorial Hero & Typography",
    src: "https://assets.awwwards.com/awards/media/cache/thumb_880_660/submissions/2026/10/6ad621912bf6a571443881.jpg",
    alt: "Editorial Hero & Typography showcase",
  },
  {
    id: "rec-2",
    title: "Interactive Studio Header",
    src: "https://assets.awwwards.com/awards/media/cache/thumb_880_660/submissions/2026/10/6ad7536ac33ae426369435.png",
    alt: "Interactive Studio Header showcase",
  },
  {
    id: "rec-3",
    title: "Minimalist Product Landing",
    src: "https://assets.awwwards.com/awards/media/cache/thumb_880_660/submissions/2026/10/6acf4c09dbb80829083894.png",
    alt: "Minimalist Product Landing showcase",
  },
  {
    id: "rec-4",
    title: "Architectural Split Showcase",
    src: "https://assets.awwwards.com/awards/media/cache/thumb_880_660/submissions/2026/10/6acf76be2f7f7264375739.jpg",
    alt: "Architectural Split Showcase",
  },
  {
    id: "rec-5",
    title: "Motion Story Section",
    src: "https://assets.awwwards.com/awards/media/cache/thumb_880_660/submissions/2026/10/6ae3676fd84ea033783765.jpg",
    alt: "Motion Story Section showcase",
  },
  {
    id: "rec-6",
    title: "Brutalist Grid Layout",
    src: "https://assets.awwwards.com/awards/media/cache/thumb_880_660/submissions/2026/10/6ad604f94b29f341656672.jpg",
    alt: "Brutalist Grid Layout showcase",
  },
  {
    id: "rec-7",
    title: "Modular Feature Bento",
    src: "https://assets.awwwards.com/awards/media/cache/thumb_880_660/submissions/2026/10/6acfa75596d95544901222.jpg",
    alt: "Modular Feature Bento showcase",
  },
  {
    id: "rec-8",
    title: "Interactive Index Table",
    src: "https://assets.awwwards.com/awards/media/cache/thumb_880_660/submissions/2026/10/6accd5a83202d399397219.jpg",
    alt: "Interactive Index Table showcase",
  },
  {
    id: "rec-9",
    title: "3D Spatial Composition",
    src: "https://assets.awwwards.com/awards/media/cache/thumb_880_660/submissions/2026/10/6ad09c2c7a290336913388.png",
    alt: "3D Spatial Composition showcase",
  },
  {
    id: "rec-10",
    title: "Abstract Shader Artwork",
    src: "https://assets.awwwards.com/awards/media/cache/thumb_880_660/submissions/2026/10/6ac3773cb81cf188519767.jpg",
    alt: "Abstract Shader Artwork showcase",
  },
];

function RecentlyAddedSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const hasTitleStarted = useInViewOnce(sectionRef, 0.25);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const positionsRef = useRef<number[]>([]);
  const trackOriginRef = useRef(0);
  const rearrangeAtRef = useRef(0);
  const hoveredIdxRef = useRef<number | null>(null);
  const draggingIdxRef = useRef<number | null>(null);
  const dragStartXRef = useRef(0);
  const dragStartCardXRef = useRef(0);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [cardWidth, setCardWidth] = useState(() => {
    if (typeof window === "undefined") return 660;
    return window.innerWidth >= 1024
      ? 660
      : window.innerWidth >= 640
        ? 520
        : 380;
  });

  useLayoutEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setCardWidth(w >= 1024 ? 660 : w >= 640 ? 520 : 380);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const gap = 24;
  const step = cardWidth + gap;
  const totalSpan = RECENTLY_ADDED_ITEMS.length * step;
  const cardHeight = Math.round(cardWidth * 0.625);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    positionsRef.current = RECENTLY_ADDED_ITEMS.map((_, i) => i * step);
    trackOriginRef.current = 0;

    const applyAll = () => {
      RECENTLY_ADDED_ITEMS.forEach((_, i) => {
        const el = cardRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${positionsRef.current[i].toFixed(2)}px, 0, 0)`;
        }
      });
    };

    applyAll();
    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();
    const speed = 150;

    const wrapX = (x: number) => {
      const minX = -step;
      return ((((x - minX) % totalSpan) + totalSpan) % totalSpan) + minX;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      trackOriginRef.current = wrapX(trackOriginRef.current - speed * dt);

      const shouldRearrange =
        hoveredIdxRef.current === null &&
        draggingIdxRef.current === null &&
        now >= rearrangeAtRef.current;

      RECENTLY_ADDED_ITEMS.forEach((_, i) => {
        if (hoveredIdxRef.current === i || draggingIdxRef.current === i) return;

        let nextX = wrapX(positionsRef.current[i] - speed * dt);

        if (shouldRearrange) {
          const idealX = wrapX(trackOriginRef.current + i * step);
          let diff = idealX - nextX;
          if (diff > totalSpan / 2) diff -= totalSpan;
          if (diff < -totalSpan / 2) diff += totalSpan;

          if (Math.abs(diff) > 0.5) {
            nextX = wrapX(nextX + diff * Math.min(1, dt * 5.5));
          } else {
            nextX = idealX;
          }
        }

        positionsRef.current[i] = nextX;

        const el = cardRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${nextX.toFixed(2)}px, 0, 0)`;
        }
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [step, totalSpan]);

  const handlePointerDown = (
    idx: number,
    e: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (e.button !== 0) return;
    draggingIdxRef.current = idx;
    dragStartXRef.current = e.clientX;
    dragStartCardXRef.current = positionsRef.current[idx] ?? idx * step;
    setDraggingIdx(idx);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (
    idx: number,
    e: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (draggingIdxRef.current !== idx) return;
    const dx = e.clientX - dragStartXRef.current;
    const nextX = dragStartCardXRef.current + dx;
    positionsRef.current[idx] = nextX;
    const el = cardRefs.current[idx];
    if (el) {
      el.style.transform = `translate3d(${nextX.toFixed(2)}px, 0, 0)`;
    }
  };

  const handlePointerEnd = (
    idx: number,
    e: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (draggingIdxRef.current !== idx) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const minX = -step;
    const maxX = totalSpan - step;
    let x = positionsRef.current[idx];
    while (x < minX) x += totalSpan;
    while (x > maxX) x -= totalSpan;
    positionsRef.current[idx] = x;

    draggingIdxRef.current = null;
    setDraggingIdx(null);
    rearrangeAtRef.current = performance.now() + 2500;
  };

  return (
    <section ref={sectionRef} className="relative z-10 w-full pt-4 pb-28 sm:pb-36">
      <div className="mx-auto max-w-[1380px] px-6">
        <h2 className="text-center text-4xl leading-[1.15] font-medium tracking-[-0.03em] text-zinc-950 sm:text-[42px] md:text-[44px] lg:text-[46px] xl:text-[56px]">
          <WaveRevealLine
            hasStarted={hasTitleStarted}
            svgContent="Freshly added to the collection..."
          >
            Freshly added to the collection...
          </WaveRevealLine>
        </h2>
      </div>

      {/* Single right-to-left track: per-item hover stop + draggable cards */}
      <div
        ref={stageRef}
        className="relative mt-10 w-full select-none touch-pan-y overflow-x-clip overflow-y-visible sm:mt-14"
        style={{ height: `${cardHeight}px` }}
      >
        {RECENTLY_ADDED_ITEMS.map((item, idx) => {
          const isHovered = hoveredIdx === idx;
          const isDragging = draggingIdx === idx;

          return (
            <div
              key={item.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onPointerDown={(e) => handlePointerDown(idx, e)}
              onPointerMove={(e) => handlePointerMove(idx, e)}
              onPointerUp={(e) => handlePointerEnd(idx, e)}
              onPointerCancel={(e) => handlePointerEnd(idx, e)}
              onMouseEnter={() => {
                hoveredIdxRef.current = idx;
                setHoveredIdx(idx);
              }}
              onMouseLeave={() => {
                hoveredIdxRef.current = null;
                setHoveredIdx(null);
                rearrangeAtRef.current = performance.now() + 2500;
              }}
              className={`group absolute top-0 left-0 ${
                isDragging ? "cursor-grabbing" : "cursor-grab"
              }`}
              style={{
                width: `${cardWidth}px`,
                zIndex: isDragging ? 50 : isHovered ? 40 : 10,
                willChange: "transform",
              }}
            >
              <div
                className={`relative overflow-hidden bg-zinc-950 transition-[border-radius,scale,transform] duration-300 ease-out ${
                  isDragging
                    ? "scale-[1.2] rounded-[220px]"
                    : "scale-100 rounded-[0px] group-hover:scale-[1.2] group-hover:rounded-[220px]"
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-950">
                  {/* Centered title sitting on the black backing at the bottom, revealed when image translates up */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex h-[42px] items-center justify-center px-6 text-center">
                    <span className="truncate text-sm font-medium tracking-[-0.01em] text-white">
                      {item.title}
                    </span>
                  </div>

                  {/* Image slides up on hover/drag to reveal the black container + title below */}
                  <img
                    src={item.src}
                    alt={item.alt}
                    className={`relative z-10 h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isDragging
                        ? "-translate-y-[42px]"
                        : "translate-y-0 group-hover:-translate-y-[42px]"
                    }`}
                    draggable={false}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

type PricingPlanKey = "lifetime" | "yearly";

const PRICING_PLANS: Record<
  PricingPlanKey,
  {
    label: string;
    price: string;
    cadence: string;
    tagline: string;
    cta: string;
    includedIntro?: string;
    features: string[];
  }
> = {
  lifetime: {
    label: "Lifetime",
    price: "$69",
    cadence: "once",
    tagline: "Pay once, keep everything",
    cta: "Get lifetime — $69",
    includedIntro: "Everything in Yearly, plus:",
    features: [
      "Pay once, keep everything",
      "Every future item included forever",
      "One payment, access never expires",
    ],
  },
  yearly: {
    label: "Yearly",
    price: "$39",
    cadence: "per year",
    tagline: "Full access, renewed each year",
    cta: "Get yearly — $39",
    features: [
      "Full access, renewed each year",
      "New items as they ship all year",
      "Installed code stays yours if you stop",
      "Installs with one shadcn command",
      "Built on shadcn tokens, so it adapts to your brand's theme and colours",
      "Light and dark themes, accessibility and reduced motion included",
      "An AI command and a DESIGN.md file, so your agent doesn't make mistakes",
      "Commercial use in products you sell",
    ],
  },
};

function useAnimatedPriceDigits(targetValue: number) {
  const targetTens = Math.floor(targetValue / 10);
  const targetOnes = targetValue % 10;

  const [digits, setDigits] = useState<[number, number]>([targetTens, targetOnes]);
  const [flickerMask, setFlickerMask] = useState<[boolean, boolean]>([false, false]);
  const currentRef = useRef<[number, number]>([targetTens, targetOnes]);

  useEffect(() => {
    const targets: [number, number] = [targetTens, targetOnes];
    const starts: [number, number] = [...currentRef.current];
    if (starts[0] === targets[0] && starts[1] === targets[1]) return;

    const timers: number[] = [];
    const stepMs = 95;

    targets.forEach((target, idx) => {
      const start = starts[idx];
      const delta = target - start;
      const steps = Math.abs(delta);
      if (steps === 0) return;
      const dir = delta > 0 ? 1 : -1;

      for (let s = 1; s <= steps; s++) {
        const nextVal = start + s * dir;
        const delay = s * stepMs;

        const flickerTimer = window.setTimeout(() => {
          setFlickerMask((prev) => {
            const next: [boolean, boolean] = [...prev];
            next[idx] = true;
            return next;
          });
        }, Math.max(0, delay - 28));

        const stepTimer = window.setTimeout(() => {
          currentRef.current[idx] = nextVal;
          setDigits((prev) => {
            const next: [number, number] = [...prev];
            next[idx] = nextVal;
            return next;
          });
          setFlickerMask((prev) => {
            const next: [boolean, boolean] = [...prev];
            next[idx] = false;
            return next;
          });
        }, delay);

        timers.push(flickerTimer, stepTimer);
      }
    });

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [targetTens, targetOnes]);

  return { digits, flickerMask };
}

function PricingSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const hasTitleStarted = useInViewOnce(sectionRef, 0.25);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlanKey>("lifetime");
  const [dragProgress, setDragProgress] = useState<number | null>(null);
  const [isKnobHovered, setIsKnobHovered] = useState(false);
  const [isKnobHeld, setIsKnobHeld] = useState(false);
  const [pillRadiusPx, setPillRadiusPx] = useState(80);

  const innerTrackRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const el = innerTrackRef.current;
    if (!el) return;
    const updateRadius = () => {
      if (el.clientHeight > 0) {
        setPillRadiusPx(Math.ceil(el.clientHeight / 2));
      }
    };
    updateRadius();
    const ro = new ResizeObserver(updateRadius);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const pointerDownRef = useRef(false);
  const isSlidingRef = useRef(false);
  const slideTimerRef = useRef<number | null>(null);
  const hasDraggedRef = useRef(false);
  const startXRef = useRef(0);
  const startProgressRef = useRef(1);
  const latestProgressRef = useRef(1);

  const active = PRICING_PLANS[selectedPlan];
  const targetPriceNumber = selectedPlan === "lifetime" ? 69 : 39;
  const { digits: priceDigits, flickerMask: priceFlicker } =
    useAnimatedPriceDigits(targetPriceNumber);
  const knobProgress =
    dragProgress !== null ? dragProgress : selectedPlan === "lifetime" ? 1 : 0;
  const isKnobPill = isKnobHovered || isKnobHeld || dragProgress !== null;

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    pointerDownRef.current = true;
    hasDraggedRef.current = false;
    setIsKnobHeld(true);
    startXRef.current = e.clientX;
    const initial = selectedPlan === "lifetime" ? 1 : 0;
    startProgressRef.current = initial;
    latestProgressRef.current = initial;
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current || !innerTrackRef.current) return;
    const dx = e.clientX - startXRef.current;
    if (!hasDraggedRef.current) {
      if (Math.abs(dx) <= 4) return;
      hasDraggedRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const travelWidth = innerTrackRef.current.clientWidth / 2;
    if (travelWidth <= 0) return;
    const next = Math.max(
      0,
      Math.min(1, startProgressRef.current + dx / travelWidth),
    );
    latestProgressRef.current = next;
    setDragProgress(next);
  };

  const handleTrackPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current) return;
    pointerDownRef.current = false;
    setIsKnobHeld(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (hasDraggedRef.current) {
      setSelectedPlan(latestProgressRef.current >= 0.5 ? "lifetime" : "yearly");
      setDragProgress(null);
    } else if (innerTrackRef.current) {
      const rect = innerTrackRef.current.getBoundingClientRect();
      const clickRatio = (e.clientX - rect.left) / rect.width;
      const nextPlan = clickRatio < 0.5 ? "yearly" : "lifetime";
      if (nextPlan !== selectedPlan) {
        isSlidingRef.current = true;
        if (slideTimerRef.current !== null) {
          window.clearTimeout(slideTimerRef.current);
        }
        slideTimerRef.current = window.setTimeout(() => {
          isSlidingRef.current = false;
          slideTimerRef.current = null;
        }, 280);
      }
      setSelectedPlan(nextPlan);
      setIsKnobHovered(true);
    }
  };

  return (
    <section
      id="pricing"
      ref={sectionRef}
      className="relative z-10 mx-auto w-full max-w-[1380px] px-6 pt-4 pb-28 sm:pb-36"
    >
      <h2 className="text-center text-4xl leading-[1.15] font-medium tracking-[-0.03em] text-zinc-950 sm:text-[42px] md:text-[44px] lg:text-[46px] xl:text-[56px]">
        <WaveRevealLine
          hasStarted={hasTitleStarted}
          svgContent="Make This Collection Yours..."
        >
          Make This Collection Yours...
        </WaveRevealLine>
      </h2>

      {/* Centered 50/50 Split Container (Olive + Dark Indigo, Light Theme) */}
      <div className="mx-auto mt-10 max-w-[880px] sm:mt-14">
        <div className="grid min-h-[440px] grid-cols-1 border border-[#28301d]/20 bg-white md:grid-cols-2">
          {/* Left Half: Big Animated Price Digits */}
          <div className="flex flex-col items-center justify-center border-b border-[#28301d]/20 bg-[#eaede2] p-8 text-center text-[#28301d] sm:p-10 md:border-r md:border-b-0">
            <div className="flex min-h-[24px] items-center justify-center">
              <span
                aria-hidden={selectedPlan !== "lifetime"}
                className={`bg-indigo-700 px-2.5 py-0.5 text-[11px] font-medium tracking-wider text-white uppercase transition-opacity duration-100 ease-out ${
                  selectedPlan === "lifetime"
                    ? "opacity-100"
                    : "pointer-events-none opacity-0"
                }`}
              >
                Best value
              </span>
            </div>

            <div className="mt-4 flex items-baseline justify-center gap-2">
              <span className="inline-flex items-baseline text-7xl leading-none font-medium tracking-[-0.03em] text-[#28301d] tabular-nums sm:text-8xl lg:text-[104px]">
                <span>$</span>
                {priceDigits.map((d, idx) => (
                  <span
                    key={idx}
                    className={`inline-block transition-opacity duration-75 ${
                      priceFlicker[idx] ? "opacity-40" : "opacity-100"
                    }`}
                  >
                    {d}
                  </span>
                ))}
              </span>
            </div>

            <span className="mt-2 text-base font-medium text-[#4b553b]">
              {active.cadence}
            </span>

            <p className="mt-2 text-sm text-[#4b553b]">
              {active.tagline}
            </p>
          </div>

          {/* Right Half: 50/50 Toggle + What's Included + Get Button */}
          <div className="flex flex-col justify-between bg-white p-6 text-[#28301d] sm:p-8">
            <div>
              {/* Segmented 50/50 Toggle (Yearly left, Lifetime right) */}
              <div
                onPointerDown={handleTrackPointerDown}
                onPointerMove={handleTrackPointerMove}
                onPointerUp={handleTrackPointerEnd}
                onPointerCancel={handleTrackPointerEnd}
                onMouseLeave={() => setIsKnobHovered(false)}
                role="switch"
                aria-checked={selectedPlan === "lifetime"}
                aria-label="Toggle between Yearly and Lifetime pricing"
                className="relative flex h-[60px] w-full cursor-pointer select-none touch-none items-center border border-[#28301d]/20 bg-[#f4f6ef] p-1.5"
              >
                <div ref={innerTrackRef} className="relative h-full w-full">
                  {/* Sliding Olive Knob */}
                  <div
                    onMouseEnter={() => setIsKnobHovered(true)}
                    onMouseLeave={() => {
                      if (!isSlidingRef.current) {
                        setIsKnobHovered(false);
                      }
                    }}
                    className="absolute cursor-grab bg-[#28301d] active:cursor-grabbing"
                    style={{
                      left: `${knobProgress * 50}%`,
                      top: isKnobPill ? "-4px" : "0px",
                      bottom: isKnobPill ? "-4px" : "0px",
                      marginLeft: isKnobPill ? "-4px" : "0px",
                      width: isKnobPill ? "calc(50% + 8px)" : "50%",
                      borderRadius: isKnobPill ? `${pillRadiusPx + 4}px` : "0px",
                      transition:
                        dragProgress !== null
                          ? "top 300ms ease-out 0ms, bottom 300ms ease-out 0ms, margin-left 300ms ease-out 0ms, width 300ms ease-out 0ms, border-radius 300ms ease-out 0ms"
                          : isKnobPill
                            ? "left 250ms ease-out, top 300ms ease-out 0ms, bottom 300ms ease-out 0ms, margin-left 300ms ease-out 0ms, width 300ms ease-out 0ms, border-radius 300ms ease-out 0ms"
                            : "left 250ms ease-out, top 300ms ease-out 100ms, bottom 300ms ease-out 100ms, margin-left 300ms ease-out 100ms, width 300ms ease-out 100ms, border-radius 300ms ease-out 100ms",
                    }}
                  />

                  {/* Labels: Yearly (left) & Lifetime (right) */}
                  <div className="pointer-events-none relative z-10 grid h-full w-full grid-cols-2">
                    <span
                      className={`flex items-center justify-center text-base font-medium tracking-[-0.02em] transition-colors duration-200 ${
                        knobProgress < 0.5 ? "text-white" : "text-[#28301d]"
                      }`}
                    >
                      Yearly
                    </span>
                    <span
                      className={`flex items-center justify-center text-base font-medium tracking-[-0.02em] transition-colors duration-200 ${
                        knobProgress >= 0.5 ? "text-white" : "text-[#28301d]"
                      }`}
                    >
                      Lifetime
                    </span>
                  </div>
                </div>
              </div>

              {/* What's Included + Bullet Points */}
              <div className="mt-7">
                <p className="text-sm font-medium text-[#28301d]">
                  What&apos;s included
                </p>

                {active.includedIntro && (
                  <p className="mt-2.5 text-sm font-medium text-indigo-800">
                    {active.includedIntro}
                  </p>
                )}

                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#4b553b] marker:text-indigo-700">
                  {active.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bottom: Get Button */}
            <div className="mt-8">
              <button
                type="button"
                className="w-full cursor-pointer rounded-[0px] bg-indigo-700 px-6 py-3.5 text-sm font-medium text-white transition-[background-color,border-radius,scale] duration-200 ease-out hover:rounded-[32px] hover:bg-indigo-800 active:scale-[0.98]"
              >
                {active.cta}
              </button>
              <p className="mt-2.5 text-center text-xs text-[#4b553b]">
                Secure checkout · No account needed
              </p>
            </div>
          </div>
        </div>

        {/* Bottom-right View full pricing link */}
        <div className="mt-5 flex justify-end">
          <a
            href="#pricing-details"
            className="inline-flex items-center gap-1.5 text-sm font-medium tracking-[-0.01em] text-[#28301d] transition-colors hover:text-indigo-700"
          >
            <span>View full pricing</span>
            <ArrowUpRightIcon size={15} weight="bold" />
          </a>
        </div>
      </div>
    </section>
  );
}

const FAQ_ITEMS: { question: string; answer: string }[] = [
  {
    question: "What is craftUI?",
    answer:
      "craftUI (craftui.space) is a paid shadcn/ui library of sections, blocks, interactions, WebGL backgrounds and isometric illustrations for React, built solo by Indranil. You install each item with the shadcn CLI, and its source lands in your project. It is not the .NET MAUI CraftUI, the CraftUI Minecraft mod, the AI generator at craftui.studio or the Craft CMS package.",
  },
  {
    question: "Why copy the source instead of installing an npm package?",
    answer:
      "Copying the source gives you ownership of the code. You can adapt every item to your product without fighting a library's API or waiting for upstream releases.",
  },
  {
    question: "Which frameworks are supported?",
    answer:
      "Any React framework that shadcn/ui supports: Next.js, React Router, Astro, Vite, TanStack Start and others.",
  },
  {
    question: "Do I need to use Tailwind CSS?",
    answer:
      "Yes. Items are styled with Tailwind CSS utility classes and shadcn's CSS variables, the same as shadcn/ui itself, so they pick up your colours, radius and dark mode.",
  },
  {
    question: "Is craftUI free?",
    answer:
      "Every preview and the docs are free to explore. Viewing an item's code and installing it need the yearly or lifetime plan, both on the pricing page.",
  },
  {
    question: "Do I need an account before I buy?",
    answer:
      "No. Pay with your email at checkout, then sign in with a magic link sent to that same email. Your access is unlocked as soon as you sign in.",
  },
  {
    question: "How do I install a paid item?",
    answer:
      "Sign in, open the item's page and copy its install command. It carries your personal access link, so run it in your project as it is and the shadcn CLI adds the files.",
  },
  {
    question: "What happens when a yearly plan ends?",
    answer:
      "Everything you already installed stays in your project: the code is yours. Viewing the source and installing more items need an active plan again.",
  },
];

function FaqSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const hasTitleStarted = useInViewOnce(sectionRef, 0.25);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const renderFaqCard = (
    item: { question: string; answer: string },
    idx: number,
  ) => {
    const isOpen = openIndex === idx;
    return (
      <div
        key={item.question}
        className={`rounded-[0px] transition-[background-color,color,border-radius] duration-300 ease-out ${
          isOpen
            ? "bg-blue-600 text-white hover:rounded-[160px]"
            : "bg-zinc-200/75 text-zinc-950 hover:rounded-[44px] hover:bg-zinc-200"
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setOpenIndex(isOpen ? null : idx);
          }}
          aria-expanded={isOpen}
          className={`flex w-full cursor-pointer items-center justify-between gap-4 text-left transition-[padding] duration-250 ease-out ${
            isOpen
              ? "px-11 py-7 sm:px-16 sm:py-9"
              : "px-6 py-5 sm:px-8 sm:py-6"
          }`}
        >
          <span className="text-base font-medium tracking-[-0.015em] sm:text-lg">
            {item.question}
          </span>
          <CaretDownIcon
            size={16}
            weight="bold"
            className={`shrink-0 ${isOpen ? "text-white" : "text-zinc-600"}`}
          />
        </button>

        <div
          className="grid transition-[grid-template-rows] duration-250 ease-out"
          style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
        >
          <div className="overflow-hidden">
            <p
              className={`text-sm leading-relaxed text-blue-50 transition-[padding] duration-250 ease-out sm:text-base ${
                isOpen
                  ? "px-11 pb-8 sm:px-16 sm:pb-10"
                  : "px-6 pb-6 sm:px-8 sm:pb-7"
              }`}
            >
              {item.answer}
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="relative z-10 mx-auto w-full max-w-[1380px] px-6 pt-4 pb-28 sm:pb-36"
    >
      <h2 className="text-center text-4xl leading-[1.15] font-medium tracking-[-0.03em] text-zinc-950 sm:text-[42px] md:text-[44px] lg:text-[46px] xl:text-[56px]">
        <WaveRevealLine
          hasStarted={hasTitleStarted}
          svgContent="Frequently asked questions"
        >
          Frequently asked questions
        </WaveRevealLine>
      </h2>

      <div className="mt-10 grid grid-cols-1 items-start gap-3 sm:mt-14 sm:gap-4 lg:grid-cols-2 lg:gap-6">
        <div className="flex flex-col gap-3 sm:gap-4">
          {FAQ_ITEMS.slice(0, 4).map((item, i) => renderFaqCard(item, i))}
        </div>
        <div className="flex flex-col gap-3 sm:gap-4">
          {FAQ_ITEMS.slice(4).map((item, i) => renderFaqCard(item, i + 4))}
        </div>
      </div>
    </section>
  );
}

export default function HeroSectionAbstract() {
  const [activeNav, setActiveNav] = useState<"sections" | "blocks" | "kits">(
    "sections",
  );
  const [hoveredNav, setHoveredNav] = useState<
    "sections" | "blocks" | "kits" | null
  >(null);
  const [indicatorStyle, setIndicatorStyle] = useState({
    left: 0,
    width: 0,
  });
  const [indicatorReady, setIndicatorReady] = useState(false);
  const navRefs = useRef<
    Record<"sections" | "blocks" | "kits", HTMLButtonElement | null>
  >({
    sections: null,
    blocks: null,
    kits: null,
  });

  const targetNav = hoveredNav ?? activeNav;
  const isIndicatorRoundedFull = hoveredNav !== null;

  useLayoutEffect(() => {
    const el = navRefs.current[targetNav];
    if (!el) return;
    setIndicatorStyle({
      left: el.offsetLeft,
      width: el.offsetWidth,
    });
    if (!indicatorReady) {
      requestAnimationFrame(() => setIndicatorReady(true));
    }
  }, [targetNav, indicatorReady]);
  const [phase, setPhase] = useState(-10.0);
  const [dragBlend, setDragBlend] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1440,
  );

  useLayoutEffect(() => {
    const updateWidth = () => setViewportWidth(window.innerWidth);
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // Viewport-proportional geometry so zooming out (e.g. 50%) keeps image & scroll physical size constant
  const effectiveVw = Math.max(viewportWidth, 768);
  const cardWidth = Math.round(effectiveVw * 0.36);
  const arcRadius = Math.round(cardWidth * 2.65);
  const flatSpacing = Math.round(cardWidth * 0.9 + effectiveVw * 0.021);
  const stageHeight = Math.round(cardWidth * 0.68);

  const flatSpacingRef = useRef(flatSpacing);
  flatSpacingRef.current = flatSpacing;

  const phaseRef = useRef(-10.0);
  const targetPhaseRef = useRef(0);
  const dragBlendRef = useRef(1);
  const modeRef = useRef<MotionMode>("intro_wait");
  const pausedRef = useRef(false);

  const dragStartXRef = useRef(0);
  const dragStartPhaseRef = useRef(0);
  const lastDragXRef = useRef(0);
  const lastDragTimeRef = useRef(0);
  const velocityRef = useRef(26.0);
  const pointerDownRef = useRef(false);
  const hasDraggedRef = useRef(false);

  // Trigger showcase initial coast + fade-in right away on mount
  useEffect(() => {
    const mountTimer = window.setTimeout(() => {
      setHasMounted(true);
    }, 40);
    const introTimer = window.setTimeout(() => {
      if (modeRef.current === "intro_wait") {
        modeRef.current = "coasting";
      }
    }, 120);
    return () => {
      window.clearTimeout(mountTimer);
      window.clearTimeout(introTimer);
    };
  }, []);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  // Step item-by-item when idle: hold on centered card, then glide next item into center
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!pausedRef.current && modeRef.current === "idle") {
        targetPhaseRef.current = Math.round(phaseRef.current) + 1;
        modeRef.current = "snapping";
      }
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const mode = modeRef.current;

      // Smoothly morph between curved arc (0) and flat horizontal strip (1)
      const targetBlend =
        mode === "intro_wait" || mode === "dragging" || mode === "coasting"
          ? 1
          : 0;
      const blendDiff = targetBlend - dragBlendRef.current;
      if (Math.abs(blendDiff) > 0.001) {
        dragBlendRef.current += blendDiff * Math.min(1, dt * 11);
        setDragBlend(dragBlendRef.current);
      } else if (dragBlendRef.current !== targetBlend) {
        dragBlendRef.current = targetBlend;
        setDragBlend(targetBlend);
      }

      if (mode === "coasting") {
        phaseRef.current += velocityRef.current * dt;
        // Exponential friction for natural free scroll decay
        velocityRef.current *= Math.exp(-2.6 * dt);
        setPhase(phaseRef.current);

        if (Math.abs(velocityRef.current) < 0.35) {
          targetPhaseRef.current = Math.round(
            phaseRef.current + velocityRef.current * 0.12,
          );
          velocityRef.current = 0;
          modeRef.current = "snapping";
        }
      } else if (mode === "snapping") {
        const diff = targetPhaseRef.current - phaseRef.current;
        if (Math.abs(diff) > 0.0008) {
          phaseRef.current += diff * Math.min(1, dt * 7);
          setPhase(phaseRef.current);
        } else {
          phaseRef.current = targetPhaseRef.current;
          setPhase(phaseRef.current);
          if (Math.abs(dragBlendRef.current) < 0.005) {
            modeRef.current = "idle";
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleCardClick = (offset: number) => {
    if (hasDraggedRef.current) return;
    targetPhaseRef.current = Math.round(phaseRef.current + offset);
    modeRef.current = "snapping";
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    pointerDownRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartPhaseRef.current = phaseRef.current;
    lastDragXRef.current = e.clientX;
    lastDragTimeRef.current = performance.now();
    velocityRef.current = 0;
    hasDraggedRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current) return;
    const dx = e.clientX - dragStartXRef.current;

    // Only enter flat drag mode (and capture pointer) once pointer slides past 8px
    if (!hasDraggedRef.current) {
      if (Math.abs(dx) <= 8) return;
      hasDraggedRef.current = true;
      modeRef.current = "dragging";
      setIsDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      // Re-anchor start to avoid a jump after the 8px threshold
      dragStartXRef.current = e.clientX;
      lastDragXRef.current = e.clientX;
      lastDragTimeRef.current = performance.now();
      return;
    }

    const now = performance.now();
    const dt = Math.max((now - lastDragTimeRef.current) / 1000, 0.001);
    const stepDx = e.clientX - lastDragXRef.current;
    const spacing = flatSpacingRef.current;
    const instantVel = (-stepDx / spacing / dt) * 2.4;
    // Smooth velocity sample to avoid jitter on release
    velocityRef.current = velocityRef.current * 0.4 + instantVel * 0.6;
    lastDragXRef.current = e.clientX;
    lastDragTimeRef.current = now;

    const nextPhase = dragStartPhaseRef.current - dx / spacing;
    phaseRef.current = nextPhase;
    setPhase(nextPhase);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current) return;
    pointerDownRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);

    if (hasDraggedRef.current) {
      // Clamp peak flick velocity and coast freely before snapping
      velocityRef.current = Math.max(-16, Math.min(16, velocityRef.current));
      modeRef.current = "coasting";
    }

    window.setTimeout(() => {
      hasDraggedRef.current = false;
    }, 0);
  };

  return (
    <div
      className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#fafafa] text-zinc-950 selection:bg-blue-600/15 selection:text-blue-950"
      style={{ fontFamily: "'Geist Sans', system-ui, sans-serif" }}
    >
      <div className="flex min-h-screen w-full flex-col">
        {/* Floating Compact Dark Navbar (always visible at top) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex w-full justify-center px-4 pt-5 sm:pt-6">
        <div className="pointer-events-auto inline-flex items-center gap-10 rounded-none bg-zinc-900 py-2.5 pr-2.5 pl-5 text-zinc-100 sm:gap-14 md:gap-16">
          {/* Group 1: Brand Icon + Name */}
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2.5 text-white transition-opacity duration-150 hover:opacity-85"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-none bg-blue-600 text-white">
              <CubeIcon size={13} weight="fill" />
            </span>
            <span className="text-[14px] font-medium tracking-[-0.02em]">
              craftUI
            </span>
          </a>

          {/* Group 2: Primary Nav with Animated Indicator */}
          <nav
            onMouseLeave={() => setHoveredNav(null)}
            className="relative hidden items-center gap-2 md:flex"
          >
            {/* Sliding Indicator: 16px (pill) on selected item, 0px on other items so 250ms ease-out morphs smoothly */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 bg-white/12"
              style={{
                transform: `translate3d(${indicatorStyle.left}px, 0, 0)`,
                width: indicatorStyle.width,
                borderRadius: isIndicatorRoundedFull ? "32px" : "0px",
                transition: indicatorReady
                  ? "transform 250ms ease-out, width 250ms ease-out, border-radius 250ms ease-out"
                  : "none",
              }}
            />

            <button
              ref={(el) => {
                navRefs.current.sections = el;
              }}
              type="button"
              onMouseEnter={() => setHoveredNav("sections")}
              onClick={() => setActiveNav("sections")}
              className={`relative z-10 cursor-pointer whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                targetNav === "sections" || activeNav === "sections"
                  ? "text-white"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              Sections
            </button>
            <button
              ref={(el) => {
                navRefs.current.blocks = el;
              }}
              type="button"
              onMouseEnter={() => setHoveredNav("blocks")}
              onClick={() => setActiveNav("blocks")}
              className={`relative z-10 cursor-pointer whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                targetNav === "blocks" || activeNav === "blocks"
                  ? "text-white"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              Blocks
            </button>
            <button
              ref={(el) => {
                navRefs.current.kits = el;
              }}
              type="button"
              onMouseEnter={() => setHoveredNav("kits")}
              onClick={() => setActiveNav("kits")}
              className={`relative z-10 flex cursor-pointer items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                targetNav === "kits" || activeNav === "kits"
                  ? "text-white"
                  : "text-zinc-300 hover:text-white"
              }`}
            >
              UI kits
              <CaretDownIcon
                size={11}
                weight="bold"
                className={`opacity-70 transition-transform duration-150 ${
                  activeNav === "kits" ? "rotate-180" : ""
                }`}
              />
            </button>
          </nav>

          {/* Group 3: Search Icon, Theme, Pricing, Dashboard */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              aria-label="Search sections"
              className="shrink-0 cursor-pointer rounded-[0px] p-2 text-zinc-300 transition-[color,background-color,border-radius,scale] duration-200 ease-out hover:rounded-[32px] hover:bg-white/[0.08] hover:text-white active:scale-[0.94]"
            >
              <MagnifyingGlassIcon size={15} weight="bold" />
            </button>

            <button
              type="button"
              aria-label="Toggle theme"
              className="shrink-0 cursor-pointer rounded-[0px] p-2 text-zinc-300 transition-[color,background-color,border-radius,scale] duration-200 ease-out hover:rounded-[32px] hover:bg-white/[0.08] hover:text-white active:scale-[0.94]"
            >
              <CircleHalfIcon size={15} weight="fill" />
            </button>

            <a
              href="#pricing"
              className="hidden shrink-0 whitespace-nowrap rounded-[0px] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-[color,background-color,border-radius,scale] duration-200 ease-out hover:rounded-[32px] hover:bg-white/[0.08] hover:text-white active:scale-[0.94] sm:inline-block"
            >
              Pricing
            </a>

            <button
              type="button"
              className="shrink-0 cursor-pointer whitespace-nowrap rounded-[0px] bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white transition-[background-color,border-radius,scale] duration-200 ease-out hover:rounded-[32px] hover:bg-blue-700 active:scale-[0.94]"
            >
              Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Hero Main Layout */}
      <main className="relative z-10 flex w-full flex-1 flex-col items-center justify-center pt-24 pb-14 sm:pt-28 sm:pb-20">
        {/* 1. Centered Hero Copy at Top */}
        <section className="mx-auto w-full max-w-6xl px-6 text-center">
          <h1 className="text-5xl font-medium tracking-[-0.03em] text-zinc-950 sm:text-7xl md:text-[88px] lg:text-[100px] md:leading-[1.02]">
            <WaveRevealLine
              hasStarted={hasMounted}
              delayMs={0}
              svgContent="Make your website"
            >
              Make your website
            </WaveRevealLine>
            <WaveRevealLine
              hasStarted={hasMounted}
              delayMs={85}
              svgContent="NOT-ORDINARY"
            >
              <span className="mt-1 inline-block font-medium tracking-[-0.02em] uppercase">
                NOT-ORDINARY
              </span>
            </WaveRevealLine>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-pretty text-[16px] leading-[1.6] text-zinc-600 sm:text-[18px]">
            Production-ready shadcn/ui sections, blocks, illustrations and
            isometric art for SaaS and startup sites.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              className="cursor-pointer rounded-[0px] bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-[scale,background-color,border-radius] duration-200 ease-out hover:rounded-[32px] hover:bg-blue-700 active:scale-[0.94]"
            >
              Explore Components
            </button>
            <button
              type="button"
              className="cursor-pointer rounded-[0px] border border-zinc-200 bg-white px-5 py-2.5 text-sm font-medium text-zinc-900 transition-[scale,border-color,background-color,border-radius] duration-200 ease-out hover:rounded-[32px] hover:border-zinc-300 hover:bg-zinc-100 active:scale-[0.94]"
            >
              Get Pro
            </button>
          </div>
        </section>

        {/* 2. Bottom Concave Curved Item-by-Item Showcase */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className={`relative mt-20 w-full select-none touch-pan-y overflow-visible sm:mt-24 ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          style={{
            height: `${stageHeight}px`,
            opacity: hasMounted ? 1 : 0,
            transition: "opacity 500ms cubic-bezier(0.22, 1, 0.36, 1)",
            transitionDelay: hasMounted ? "220ms" : "0ms",
          }}
        >
          {RING_SLIDES.map((slide, i) => {
            let offset = (i - phase) % TOTAL;
            if (offset > TOTAL / 2) offset -= TOTAL;
            if (offset < -TOTAL / 2) offset += TOTAL;

            const isVisible = Math.abs(offset) <= 1.85 + dragBlend * 1.1;
            const isCenter = Math.abs(offset) < 0.25 && dragBlend < 0.15;
            const thetaRad = ((offset * ANGLE_STEP_DEG) * Math.PI) / 180;
            const arcX = arcRadius * Math.sin(thetaRad);
            const arcY = -arcRadius * (1 - Math.cos(thetaRad));
            const arcRotate = -offset * ANGLE_STEP_DEG;
            const arcScale = Math.max(0.72, 1.12 - Math.abs(offset) * 0.34);

            const flatX = offset * flatSpacing;
            const flatY = 0;
            const flatRotate = 0;
            const flatScale = 0.9;

            const x = arcX * (1 - dragBlend) + flatX * dragBlend;
            const y = arcY * (1 - dragBlend) + flatY * dragBlend;
            const rotateDeg = arcRotate * (1 - dragBlend) + flatRotate * dragBlend;
            const scale = arcScale * (1 - dragBlend) + flatScale * dragBlend;

            return (
              <div
                key={`${slide.id}-${i}`}
                onClick={() => handleCardClick(offset)}
                role="button"
                tabIndex={isVisible ? 0 : -1}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleCardClick(offset);
                  }
                }}
                aria-label={slide.alt}
                className={`absolute bottom-0 left-1/2 aspect-[16/10] cursor-pointer ${
                  isCenter ? "group" : ""
                }`}
                style={{
                  width: `${cardWidth}px`,
                  transform: `translate3d(calc(-50% + ${x}px), ${y}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
                  opacity: isVisible ? 1 : 0,
                  pointerEvents: isVisible ? "auto" : "none",
                  zIndex: Math.round(20 - Math.abs(offset) * 4),
                  willChange: "transform, opacity",
                }}
              >
                <div
                  onMouseEnter={() => setIsPaused(true)}
                  onMouseLeave={() => setIsPaused(false)}
                  className={`relative h-full w-full overflow-hidden bg-zinc-950 transition-[border-radius,scale] duration-300 ease-out ${
                    isCenter
                      ? "scale-100 rounded-[0px] group-hover:scale-[1.2] group-hover:rounded-[220px]"
                      : "rounded-[0px]"
                  }`}
                >
                  {/* Centered title sitting on the black backing at the bottom, revealed when image slides up */}
                  {isCenter && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex h-[42px] items-center justify-center px-6 text-center">
                      <span className="truncate text-sm font-medium tracking-[-0.01em] text-white">
                        {slide.title}
                      </span>
                    </div>
                  )}

                  {/* Image slides up on hover to reveal the black container + title below */}
                  <img
                    src={slide.src}
                    alt={slide.alt}
                    className={`relative z-10 h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isCenter
                        ? "translate-y-0 group-hover:-translate-y-[42px]"
                        : ""
                    }`}
                    draggable={false}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </main>
      </div>

      {/* Editorial Statement Section */}
      <AnimatedEditorialStatement />

      {/* Auto-Switching Tabview + 3x2 Grid Section */}
      <ShowcaseTabsSection />

      {/* Interactive Preview Window Section */}
      <SeeForYourselfSection />

      {/* Recently Added Bi-Directional Overlapping Track Section */}
      <RecentlyAddedSection />

      {/* Pricing Section */}
      <PricingSection />

      {/* FAQ Section */}
      <FaqSection />
    </div>
  );
}
