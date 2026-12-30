import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  crustDips,
  ingredientChips,
  type Category,
  type MotionKind,
} from "../data/menu";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { useLanguage } from "../i18n/LanguageContext";

type CarouselProps = {
  category: Category;
  onActive?: (productId: string) => void;
};

type Pose = {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  rotationY: number;
  opacity: number;
  z: number;
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function CrustDips({
  label,
  names,
  currency,
  className = "",
}: {
  label: string;
  names: { truffe: string; pesto: string; ricotta: string };
  currency: string;
  className?: string;
}) {
  return (
    <div data-reveal className={className}>
      <p className="text-[11px] tracking-[0.22em] text-white/45 uppercase">{label}</p>
      <p className="mt-1 text-[13px] leading-snug text-white/80">
        {crustDips.map((dip, index) => (
          <span key={dip.id} className="whitespace-nowrap">
            {index > 0 ? <span className="mx-1.5 text-white/30">·</span> : null}
            {names[dip.id]}
            <span className="ms-1 tabular-nums text-white/55">{dip.price}</span>
          </span>
        ))}
        <span className="ms-1.5 text-white/45">{currency}</span>
      </p>
    </div>
  );
}

function wrapDistance(index: number, current: number, count: number) {
  if (count <= 1) return 0;
  let delta = index - current;
  if (delta > count / 2) delta -= count;
  if (delta < -count / 2) delta += count;
  return delta;
}

function poseFor(shift: number, motion: MotionKind, spacing: number): Pose {
  const dist = Math.abs(shift);
  const scale = Math.max(0.7, 1 - dist * 0.15);
    const opacity = dist > 2.2 ? 0 : Math.max(0, 1 - dist * 0.5);
  let rotation = 0;
  let rotationY = 0;
  let y = dist * 10;

  if (motion === "pizza") rotation = shift * -12;
  else if (motion === "folded") y = dist * 6;
  else if (motion === "plate") y = dist * 8;
  else if (motion === "dessert") y = dist * 14;
  else y = 0;

  return {
    x: shift * spacing,
    y,
    scale,
    rotation,
    rotationY,
    opacity,
    z: 100 - dist * 10,
  };
}

export function Carousel({ category, onActive }: CarouselProps) {
  const reduced = usePrefersReducedMotion();
  const { t, dir } = useLanguage();
  const PrevIcon = dir === "rtl" ? ChevronRight : ChevronLeft;
  const NextIcon = dir === "rtl" ? ChevronLeft : ChevronRight;
  const products = category.products;
  const count = products.length;
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const dragRef = useRef(0);
  const spacingRef = useRef(420);
  const reducedRef = useRef(reduced);
  const stageRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const slidesRef = useRef<(HTMLDivElement | null)[]>([]);
  const layoutRef = useRef<(animate: boolean) => void>(() => {});
  const pointerRef = useRef<{ x: number; y: number; t: number; id: number } | null>(null);
  const draggingRef = useRef(false);
  const wheelLock = useRef(false);

  const product = products[index] ?? products[0];
  const chips = ingredientChips(product?.description || "");

  useEffect(() => {
    if (product) onActive?.(product.id);
  }, [onActive, product]);
  const longName = (product?.name.length ?? 0) > 18;
  const [shortPhone, setShortPhone] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 899px) and (max-height: 719px)").matches,
  );

  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 899px) and (max-height: 719px)");
    const sync = () => setShortPhone(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const layout = useCallback(
    (animate: boolean) => {
      const stage = stageRef.current;
      if (!stage) return;
      const mobile = window.innerWidth < 900;
      if (mobile && category.motion === "pizza" && !shortPhone) {
        // The slide sits at 46% of the stage, so the pizza must stay inside that box.
        const gap = 10;
        const byStage = Math.floor(stage.clientHeight * 0.92 - gap * 2);
        const fitted = Math.min(
          window.innerWidth * 0.84,
          window.innerHeight * 0.42,
          440,
          Math.max(140, byStage),
        );
        stage.style.setProperty("--pizza-size", `${Math.round(fitted)}px`);
      } else {
        stage.style.removeProperty("--pizza-size");
      }
      const active = slidesRef.current[indexRef.current];
      const activeWidth = active?.getBoundingClientRect().width || stage.clientWidth * 0.46;
      const gap = category.motion === "dessert" ? (mobile ? 0.98 : 1.02) : mobile ? 0.58 : 0.46;
      const spacing = Math.max(180, activeWidth * gap);
      spacingRef.current = spacing || 1;
      const motion = category.motion;
      const duration = animate && !reducedRef.current ? 0.9 : 0;

      slidesRef.current.forEach((element, slideIndex) => {
        if (!element) return;
        const delta = wrapDistance(slideIndex, indexRef.current, count);
        const shift = delta + dragRef.current / spacingRef.current;
        const pose = poseFor(shift, motion, spacingRef.current);
        gsap.to(element, {
          xPercent: -50,
          yPercent: -50,
          x: pose.x,
          y: pose.y,
          scale: pose.scale,
          rotation: pose.rotation,
          rotationY: pose.rotationY,
          opacity: pose.opacity,
          duration,
          ease: "power3.out",
          overwrite: "auto",
        });
        element.style.zIndex = String(Math.round(pose.z));
        element.style.pointerEvents = Math.abs(shift) < 1.25 ? "auto" : "none";
      });
    },
    [category.motion, count, shortPhone],
  );

  useEffect(() => {
    layoutRef.current = layout;
  }, [layout]);

  useLayoutEffect(() => {
    layout(false);
  }, [layout]);

  useLayoutEffect(() => {
    const copy = rootRef.current;
    if (!copy) return;
    const nodes = copy.querySelectorAll<HTMLElement>("[data-reveal]");
    if (reduced) {
      gsap.set(nodes, { opacity: 1, y: 0 });
      return;
    }
    gsap.fromTo(
      nodes,
      { opacity: 0, y: 22 },
      { opacity: 1, y: 0, duration: 0.62, stagger: 0.045, ease: "power3.out", overwrite: "auto" },
    );
  }, [index, product?.id, reduced]);

  useEffect(() => {
    const onResize = () => layoutRef.current(false);
    window.addEventListener("resize", onResize);
    const stage = stageRef.current;
    const observer = stage ? new ResizeObserver(() => layoutRef.current(false)) : null;
    if (stage && observer) observer.observe(stage);
    return () => {
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    [-1, 0, 1].forEach((offset) => {
      const next = products[(index + offset + count) % count];
      if (!next) return;
      const image = new Image();
      image.src = next.image;
    });
  }, [count, index, products]);

  const commit = useCallback(
    (next: number) => {
      if (count < 2) return;
      const normalized = (next + count) % count;
      indexRef.current = normalized;
      dragRef.current = 0;
      setIndex(normalized);
      layoutRef.current(true);
    },
    [count],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("input, textarea, iframe, a")) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        commit(indexRef.current + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        commit(indexRef.current - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [commit]);

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (count < 2) return;
    const target = event.target as HTMLElement;
    if (target.closest("button, a")) return;
    pointerRef.current = {
      x: event.clientX,
      y: event.clientY,
      t: performance.now(),
      id: event.pointerId,
    };
    draggingRef.current = false;
  };

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const origin = pointerRef.current;
    if (!origin || origin.id !== event.pointerId) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (!draggingRef.current) {
      if (Math.abs(dx) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        pointerRef.current = null;
        return;
      }
      draggingRef.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    dragRef.current = dx;
    layout(false);
  };

  const endPointer = (event: React.PointerEvent<HTMLElement>) => {
    const origin = pointerRef.current;
    pointerRef.current = null;
    if (!origin || origin.id !== event.pointerId) return;
    const dx = event.clientX - origin.x;
    const dt = Math.max(1, performance.now() - origin.t);
    const velocity = dx / dt;
    const slide = (event.target as HTMLElement).closest<HTMLElement>("[data-index]");

    if (!draggingRef.current) {
      if (slide && Math.abs(dx) < 8) {
        const picked = Number(slide.dataset.index);
        if (picked !== indexRef.current) commit(picked);
      }
      return;
    }

    draggingRef.current = false;
    const threshold = Math.min(90, spacingRef.current * 0.18);
    if (dx <= -threshold || velocity < -0.45) commit(indexRef.current + 1);
    else if (dx >= threshold || velocity > 0.45) commit(indexRef.current - 1);
    else {
      dragRef.current = 0;
      layout(true);
    }
  };

  const onWheel = (event: React.WheelEvent<HTMLElement>) => {
    if (count < 2 || wheelLock.current) return;
    const scrollable = (event.target as HTMLElement).closest<HTMLElement>("[data-scroll]");
    if (
      scrollable &&
      scrollable.scrollHeight > scrollable.clientHeight + 4 &&
      Math.abs(event.deltaY) >= Math.abs(event.deltaX)
    ) {
      return;
    }
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(delta) < 16) return;
    wheelLock.current = true;
    commit(indexRef.current + (delta > 0 ? 1 : -1));
    window.setTimeout(() => {
      wheelLock.current = false;
    }, 680);
  };

  const parallax = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || draggingRef.current) return;
    const stage = stageRef.current;
    const active = slidesRef.current[indexRef.current]?.querySelector(".parallax");
    if (!stage || !active) return;
    const rect = stage.getBoundingClientRect();
    const rx = (event.clientX - rect.left) / rect.width - 0.5;
    const ry = (event.clientY - rect.top) / rect.height - 0.5;
    gsap.to(active, { x: rx * 16, y: ry * 10, duration: 0.7, ease: "power2.out", overwrite: "auto" });
  };

  if (!product) return null;

  return (
    <section
      ref={rootRef}
      id="carte"
      aria-roledescription="carrousel"
      aria-label={category.label}
      className={`layout${category.id === "pizze" ? " is-pizze" : ""}`}
      onWheel={onWheel}
    >
      <div
        className="name-block z-10 px-5 pt-2 md:px-12 md:pb-2 lg:px-16"
      >
        <p data-reveal className="flex items-center gap-3 text-[11px] tracking-[0.28em] text-white/45 uppercase">
          <span>{category.label}</span>
          {category.id === "panuozzo" ? (
            <span className="rounded-full border border-white/30 px-2.5 py-1 tracking-[0.14em] text-white/80">
              {t.withChips}
            </span>
          ) : null}
        </p>
        <h1
          data-reveal
          className={`font-display mt-3 font-semibold tracking-[-0.045em] text-white ${
            longName
              ? "text-[clamp(2.15rem,4.6vw,4.6rem)] leading-[0.92]"
              : "text-[clamp(3rem,6.6vw,6.6rem)] leading-[0.86]"
          }`}
        >
          {product.name}
          {product.bestSeller ? (
            <span className="ms-3 inline-block translate-y-[-0.15em] rounded-full border border-white/30 px-[0.7em] py-[0.35em] align-middle text-[0.2em] font-sans font-normal tracking-[0.16em] text-white/80 uppercase">
              {t.bestSeller}
            </span>
          ) : null}
          {product.isNew ? (
            <span className="ms-3 inline-block translate-y-[-0.15em] rounded-full border border-white/30 px-[0.7em] py-[0.35em] align-middle text-[0.2em] font-sans font-normal tracking-[0.16em] text-white/80 uppercase">
              {t.isNew}
            </span>
          ) : null}
          {product.spicy ? (
            <>
              <span className="sr-only">, {t.spicy}</span>
              <span className="ms-3 align-middle text-[0.38em] tracking-normal" aria-hidden="true">
                🌶
              </span>
            </>
          ) : null}
          {product.soldOut ? <span className="sr-only">, {t.soldOut}</span> : null}
        </h1>
        {product.soldOut ? (
          <p data-reveal className="sold-out-label mt-4">
            <span>{t.soldOut}</span>
          </p>
        ) : null}
        {product.credit ? (
          <p data-reveal className="mt-3 text-sm text-white/55">
            {product.credit}
          </p>
        ) : null}
      </div>

      <div
        ref={stageRef}
        className="stage relative min-h-0 cursor-grab overflow-hidden active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={(event) => {
          onPointerMove(event);
          parallax(event);
        }}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
      >
        {products.map((item, slideIndex) => (
          <div
            key={item.id}
            data-index={slideIndex}
            ref={(node) => {
              slidesRef.current[slideIndex] = node;
            }}
            className={`slide${item.soldOut ? " is-sold-out" : ""}`}
          >
            <div className="parallax">
              <img
                src={item.image}
                alt=""
                draggable={false}
                className={
                  category.motion === "pizza"
                    ? "pizza-mask"
                    : category.motion === "folded"
                      ? "folded-mask"
                      : item.frame === "hero"
                        ? "hero-mask"
                        : undefined
                }
                onLoad={() => layoutRef.current(false)}
              />
              {item.soldOut ? (
                <span className="sold-out-mark" aria-hidden="true">
                  {t.soldOut}
                </span>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      <div
        data-scroll
        className="meta-block no-scrollbar z-10 px-5 pt-2 pb-5 md:px-12 md:pb-0 lg:px-16"
      >
        <p data-reveal className="sr-only">
          {product.description || product.alt}
        </p>

        {chips.length > 0 ? (
          <ul data-reveal className="flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-white/15 px-3 py-1 text-[12px] text-ink/80"
              >
                {chip}
              </li>
            ))}
          </ul>
        ) : null}

        <p data-reveal className={`font-display mt-5 text-[2rem] leading-none md:mt-8 ${product.soldOut ? "text-white/45" : "text-white"}`}>
          {product.priceLabel ? (
            <>
              {product.priceLabel.split(" ")[0]}
              <span className="ms-2 font-sans text-[12px] tracking-[0.18em] text-white/55">
                {product.priceLabel.split(" ").slice(1).join(" ")}
              </span>
            </>
          ) : (
            <>
              {product.price}
              <span className="ms-2 font-sans text-[12px] tracking-[0.22em] text-white/55">{t.currency}</span>
            </>
          )}
        </p>

        {category.id === "pizze" ? (
          <CrustDips className="mt-4" label={t.crustDips} names={t.dips} currency={t.currency} />
        ) : null}

        <div data-reveal className="mt-5 flex items-center gap-4 md:mt-7">
          <p className="text-sm tracking-[0.22em] text-white/80 tabular-nums" aria-live="polite">
            {pad(index + 1)}
            <span className="mx-2 text-white/30">/</span>
            {pad(count)}
          </p>
          <button
            type="button"
            className="focus-ring grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white transition-colors duration-300 hover:border-white/55 disabled:opacity-25"
            aria-label={t.prev}
            disabled={count < 2}
            onClick={() => commit(indexRef.current - 1)}
          >
            <PrevIcon size={18} strokeWidth={1.25} />
          </button>
          <button
            type="button"
            className="focus-ring grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white transition-colors duration-300 hover:border-white/55 disabled:opacity-25"
            aria-label={t.next}
            disabled={count < 2}
            onClick={() => commit(indexRef.current + 1)}
          >
            <NextIcon size={18} strokeWidth={1.25} />
          </button>
        </div>

        <p className="mt-4 text-[11px] tracking-[0.18em] text-white/35 uppercase">
          {count > 1 ? t.drag : t.onlyOne}
        </p>

        {category.note && category.id !== "pizze" ? (
          <p className="mt-6 max-w-xs text-[12px] leading-relaxed text-white/40">{category.note}</p>
        ) : null}
      </div>
    </section>
  );
}
