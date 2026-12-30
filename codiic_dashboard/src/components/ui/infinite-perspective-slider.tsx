"use client";

import { useEffect, useRef } from "react";

export interface InfinitePerspectiveSliderItem {
  img: string;
  title: string;
  desc: string;
}

export interface InfinitePerspectiveSliderProps {
  images?: InfinitePerspectiveSliderItem[];
  cardWidth?: number;
  cardGap?: number;
  perspective?: number;
  /** Idle drift speed in px/sec. */
  driftSpeed?: number;
  /** Multiplier applied to wheel/drag deltas. */
  scrollSpeed?: number;
  /** Ease factor for position lerp (0-1). */
  scrollLerp?: number;
  /** Max rotateY tilt while moving, in degrees. */
  maxRotation?: number;
}

const ITEMS: InfinitePerspectiveSliderItem[] = [
  {
    img: "/images/industries/retail.jpg",
    title: "Retail & D2C eCommerce",
    desc: "Storefronts, multi-currency checkout & WhatsApp tracking updates.",
  },
  {
    img: "/images/industries/services.jpg",
    title: "Services & Consultants",
    desc: "Booking calendars, agent assignment & automated reminders.",
  },
  {
    img: "/images/industries/real-estate.jpg",
    title: "Real Estate & Developers",
    desc: "Property pages, lead capture & AI voice-booked site visits.",
  },
  {
    img: "/images/industries/agencies.jpg",
    title: "Creative Agencies",
    desc: "Rapid client launches, multi-client inbox & retainer invoicing.",
  },
  {
    img: "/images/industries/education.jpg",
    title: "Education & Coaching",
    desc: "Admissions pages, course brochures & automated fee reminders.",
  },
  {
    img: "/images/industries/hospitality.jpg",
    title: "Hospitality & Cafes",
    desc: "QR menus, slot reservations & WhatsApp loyalty broadcasts.",
  },
];

const DUPLICATE_COUNT = 8;

const InfinitePerspectiveSliderComp = ({
  images = ITEMS,
  cardWidth = 320,
  cardGap = 24,
  perspective = 2200,
  driftSpeed = 110,
  scrollSpeed = 1,
  scrollLerp = 0.1,
  maxRotation = 80,
}: InfinitePerspectiveSliderProps) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const posRef = useRef(0);
  const boostRef = useRef(0);
  const rotRef = useRef(0);
  const velRef = useRef(0);
  const lastTouchY = useRef(0);
  const dragRef = useRef<{ x: number } | null>(null);

  const count = images.length;
  const pitch = cardWidth + cardGap;
  const totalCards = count * DUPLICATE_COUNT;

  /* ── Animation loop: smooth drift + eased scroll boost, no flicker ── */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let rafId: number | null = null;
    let lastTime = 0;
    let visible = true;
    let tabVisible = true;

    const step = (time: number) => {
      rafId = null;
      if (!visible || !tabVisible) return;

      const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;

      // ease the scroll boost back to zero, advance position
      boostRef.current += (0 - boostRef.current) * scrollLerp;
      const vel = driftSpeed + boostRef.current;
      velRef.current = vel;
      posRef.current += vel * dt;

      // tilt follows velocity, eased
      const targetRot = Math.max(-maxRotation, Math.min(maxRotation, vel * 0.22));
      rotRef.current += (targetRot - rotRef.current) * 0.12;

      const totalLen = totalCards * pitch;

      for (let i = 0; i < totalCards; i++) {
        const card = cardsRef.current[i];
        if (!card) continue;
        const raw = i * pitch - posRef.current;
        const x = ((raw % totalLen) + totalLen) % totalLen - pitch * 2;
        card.style.transform =
          `translateX(${x}px) translateY(-50%) rotateY(${rotRef.current}deg) translateZ(0)`;
      }

      rafId = requestAnimationFrame(step);
    };

    const start = () => {
      if (rafId === null && visible && tabVisible) {
        lastTime = 0;
        rafId = requestAnimationFrame(step);
      }
    };
    const stop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const io = new IntersectionObserver(
      ([e]) => { visible = e.isIntersecting; visible ? start() : stop(); },
      { rootMargin: "128px" },
    );
    io.observe(stage);

    const onVis = () => {
      tabVisible = !document.hidden;
      tabVisible ? start() : stop();
    };
    document.addEventListener("visibilitychange", onVis);

    start();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [cardWidth, cardGap, driftSpeed, scrollLerp, maxRotation, totalCards, pitch]);

  /* ── Input: wheel + drag + touch feed the boost ── */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const push = (delta: number) => {
      boostRef.current = Math.max(-4000, Math.min(4000, boostRef.current + delta * scrollSpeed));
    };

    // Only boost from wheel while the pointer is over the slider —
    // page scroll elsewhere stays untouched.
    const onWheel = (e: WheelEvent) => {
      const r = stage.getBoundingClientRect();
      if (e.clientY >= r.top && e.clientY <= r.bottom) push(e.deltaY);
    };

    const onPointerDown = (e: PointerEvent) => {
      dragRef.current = { x: e.clientX };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      push((dragRef.current.x - e.clientX) * 2.2);
      dragRef.current.x = e.clientX;
    };
    const onPointerUp = () => { dragRef.current = null; };

    const onTouchStart = (e: TouchEvent) => {
      lastTouchY.current = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      const delta = lastTouchY.current - e.touches[0].clientY;
      lastTouchY.current = e.touches[0].clientY;
      push(delta * 2);
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    stage.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    stage.addEventListener("touchstart", onTouchStart, { passive: true });
    stage.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      window.removeEventListener("wheel", onWheel);
      stage.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      stage.removeEventListener("touchstart", onTouchStart);
      stage.removeEventListener("touchmove", onTouchMove);
    };
  }, [scrollSpeed]);

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      <div
        ref={stageRef}
        className="absolute inset-0"
        style={{ perspective: `${perspective}px`, perspectiveOrigin: "50% 50%" }}
      >
        <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
          {Array.from({ length: totalCards }, (_, i) => {
            const item = images[i % count];
            return (
              <div
                key={i}
                ref={(el) => { cardsRef.current[i] = el; }}
                className="absolute left-0 top-1/2 will-change-transform"
                style={{ width: cardWidth }}
              >
                <div className="rounded-2xl overflow-hidden shadow-lg shadow-[#064E3B]/10" style={{ aspectRatio: "3/4" }}>
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                </div>
                <div className="mt-2.5 px-1">
                  <h2 className="text-[#111827] text-sm font-semibold leading-tight">
                    {item.title}
                  </h2>
                  <p className="text-[#4B5563] text-xs mt-1 leading-snug">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Soft edge fades — cards gently fade in/out at the sides instead of popping */}
      <div
        className="absolute inset-y-0 left-0 w-8 sm:w-20 pointer-events-none z-10"
        style={{
          background:
            "linear-gradient(to right, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.4) 45%, transparent 100%)",
        }}
        aria-hidden
      />
      <div
        className="absolute inset-y-0 right-0 w-8 sm:w-20 pointer-events-none z-10"
        style={{
          background:
            "linear-gradient(to left, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.4) 45%, transparent 100%)",
        }}
        aria-hidden
      />
    </div>
  );
};

export default function InfinitePerspectiveSlider(props: InfinitePerspectiveSliderProps) {
  return (
    <div className="w-full h-[80vh] min-h-[520px] max-h-[720px] relative overflow-hidden">
      <InfinitePerspectiveSliderComp {...props} />
    </div>
  );
}
