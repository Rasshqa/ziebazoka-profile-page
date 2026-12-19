"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

export interface CarouselMemberItem {
  id: string;
  name: string;
  role: string;
  photoUrl?: string | null;
}

interface MemberCarouselProps {
  items: CarouselMemberItem[];
  size?: "hero" | "compact";
  ariaLabel?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getCircularOffset(
  index: number,
  activeIndex: number,
  total: number,
): number {
  if (total <= 1) return 0;
  let diff = index - activeIndex;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff <= -half) diff += total;
  return diff;
}

function MemberPortrait({
  item,
  isCenter,
  compact,
}: {
  item: CarouselMemberItem;
  isCenter: boolean;
  compact: boolean;
}) {
  const frameSize = compact
    ? "h-60 w-48 sm:h-68 sm:w-54"
    : "h-76 w-60 sm:h-[364px] sm:w-[292px]";

  if (item.photoUrl) {
    return (
      <div
        className={`relative select-none [mask-image:linear-gradient(to_bottom,black_88%,transparent_100%)] ${frameSize}`}
      >
        <Image
          src={item.photoUrl}
          alt={`Foto ${item.name}, ${item.role}`}
          fill
          sizes="300px"
          priority={isCenter}
          draggable={false}
          className={`object-contain object-bottom transition-[filter,opacity] duration-500 ease-in-out ${
            isCenter
              ? "drop-shadow-[0_24px_32px_rgba(11,19,43,0.28)]"
              : "drop-shadow-[0_10px_18px_rgba(11,19,43,0.14)]"
          }`}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`relative flex select-none flex-col items-center justify-end overflow-hidden rounded-t-full rounded-b-2xl bg-gradient-to-b from-primary via-primary to-primary-hover text-text-on-primary shadow-[0_24px_48px_-14px_rgba(11,19,43,0.45)] ring-1 ring-white/15 ${frameSize}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_26%,rgba(37,99,235,0.34),transparent_65%)]" />
      <div className="pointer-events-none absolute inset-x-6 top-6 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
      <div className="relative mb-auto mt-10 flex flex-col items-center">
        <span
          className={`font-display font-bold tracking-wider text-white/95 ${
            compact ? "text-4xl" : "text-5xl sm:text-6xl"
          }`}
        >
          {getInitials(item.name)}
        </span>
      </div>
      <div className="relative w-full border-t border-white/15 bg-white/8 px-3 py-2.5 text-center backdrop-blur-xs">
        <span className="block truncate text-[10px] font-semibold uppercase tracking-widest text-white/80">
          {item.role}
        </span>
      </div>
    </div>
  );
}

export function MemberCarousel({
  items,
  size = "hero",
  ariaLabel = "Carousel pengurus",
}: MemberCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayedTextIndex, setDisplayedTextIndex] = useState(0);
  const [textVisible, setTextVisible] = useState(true);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const swapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerStartX = useRef<number | null>(null);
  const total = items.length;
  const compact = size === "compact";

  useEffect(() => {
    return () => {
      if (swapTimerRef.current) clearTimeout(swapTimerRef.current);
    };
  }, []);

  const transitionTo = useCallback(
    (nextIndex: number, dir: "next" | "prev") => {
      if (total <= 1) return;
      const currentSafe = activeIndex % total;
      if (nextIndex === currentSafe) return;

      setDirection(dir);
      setActiveIndex(nextIndex);
      setTextVisible(false);

      if (swapTimerRef.current) clearTimeout(swapTimerRef.current);
      swapTimerRef.current = setTimeout(() => {
        setDisplayedTextIndex(nextIndex);
        setTextVisible(true);
      }, 170);
    },
    [activeIndex, total],
  );

  const goPrev = useCallback(() => {
    const currentSafe = activeIndex % total;
    transitionTo((currentSafe - 1 + total) % total, "prev");
  }, [activeIndex, total, transitionTo]);

  const goNext = useCallback(() => {
    const currentSafe = activeIndex % total;
    transitionTo((currentSafe + 1) % total, "next");
  }, [activeIndex, total, transitionTo]);

  const goTo = useCallback(
    (targetIndex: number) => {
      const currentSafe = activeIndex % total;
      if (targetIndex === currentSafe || total <= 1) return;
      const offset = getCircularOffset(targetIndex, currentSafe, total);
      transitionTo(targetIndex, offset >= 0 ? "next" : "prev");
    },
    [activeIndex, total, transitionTo],
  );

  if (total === 0) return null;

  const safeIndex = activeIndex % total;
  const safeTextIndex = displayedTextIndex % total;
  const displayedItem = items[safeTextIndex];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={(event) => {
        if (total <= 1) return;
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          goPrev();
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          goNext();
        }
      }}
      onPointerDown={(event) => {
        pointerStartX.current = event.clientX;
      }}
      onPointerUp={(event) => {
        if (pointerStartX.current === null || total <= 1) return;
        const deltaX = event.clientX - pointerStartX.current;
        pointerStartX.current = null;
        if (Math.abs(deltaX) > 45) {
          if (deltaX < 0) goNext();
          else goPrev();
        }
      }}
      onPointerCancel={() => {
        pointerStartX.current = null;
      }}
      className="relative mx-auto w-full max-w-5xl select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4"
    >
      {/* 3D Spatial Coverflow Stage with Smooth Fade-In / Fade-Out */}
      <div
        className={`relative overflow-hidden [--carousel-far:270px] [--carousel-step:155px] sm:[--carousel-far:430px] sm:[--carousel-step:235px] md:[--carousel-far:490px] md:[--carousel-step:280px] ${
          compact
            ? "h-[276px] sm:h-[312px]"
            : "h-[344px] sm:h-[416px]"
        }`}
        style={{ perspective: "1200px" }}
      >
        {/* Ambient Spotlight Halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-2 mx-auto h-56 w-80 rounded-full bg-accent/14 blur-3xl transition-all duration-500 ease-out"
          style={{
            opacity: textVisible ? 0.9 : 0.45,
            transform: textVisible ? "scale(1)" : "scale(0.92)",
          }}
        />

        {/* Continuous Sliding & Cross-Fading Portraits */}
        {items.map((item, idx) => {
          const offset = getCircularOffset(idx, safeIndex, total);
          const absOffset = Math.abs(offset);
          const isCenter = offset === 0;
          const isSide = absOffset === 1;
          const isVisible = absOffset <= 1;

          let transform = "translate3d(-50%, 0, 0) scale(1) rotateY(0deg)";
          let opacity = 1;
          let filter = "blur(0px) saturate(1)";
          let zIndex = 30;

          if (offset === -1) {
            transform =
              "translate3d(calc(-50% - var(--carousel-step)), 16px, -90px) scale(0.74) rotateY(16deg)";
            opacity = 0.28;
            filter = "blur(1.2px) saturate(0.7)";
            zIndex = 20;
          } else if (offset === 1) {
            transform =
              "translate3d(calc(-50% + var(--carousel-step)), 16px, -90px) scale(0.74) rotateY(-16deg)";
            opacity = 0.28;
            filter = "blur(1.2px) saturate(0.7)";
            zIndex = 20;
          } else if (offset <= -2) {
            transform =
              "translate3d(calc(-50% - var(--carousel-far)), 28px, -180px) scale(0.52) rotateY(24deg)";
            opacity = 0;
            filter = "blur(3px) saturate(0.5)";
            zIndex = 10;
          } else if (offset >= 2) {
            transform =
              "translate3d(calc(-50% + var(--carousel-far)), 28px, -180px) scale(0.52) rotateY(-24deg)";
            opacity = 0;
            filter = "blur(3px) saturate(0.5)";
            zIndex = 10;
          }

          return (
            <div
              key={item.id}
              aria-hidden={!isCenter}
              onClick={() => {
                if (isSide) goTo(idx);
              }}
              className={`carousel-slide-item absolute bottom-4 left-1/2 origin-bottom ${
                isSide
                  ? "cursor-pointer hover:!opacity-65"
                  : isCenter
                    ? "cursor-grab active:cursor-grabbing"
                    : "pointer-events-none"
              }`}
              style={{
                transform,
                opacity,
                filter,
                zIndex,
                visibility: absOffset > 2 ? "hidden" : "visible",
                pointerEvents: isVisible ? "auto" : "none",
              }}
            >
              <MemberPortrait
                item={item}
                isCenter={isCenter}
                compact={compact}
              />
            </div>
          );
        })}

        {/* Arrow Controls — Clean Black Arrows Without Circles */}
        {total > 1 ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Pengurus sebelumnya"
              className="absolute left-1 top-1/2 z-40 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center text-black transition-all duration-200 hover:-translate-x-1 hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:left-4"
            >
              <ArrowLeft
                className={compact ? "h-6 w-6" : "h-7 w-7 sm:h-8 sm:w-8"}
                strokeWidth={2.25}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Pengurus berikutnya"
              className="absolute right-1 top-1/2 z-40 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center text-black transition-all duration-200 hover:translate-x-1 hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:right-4"
            >
              <ArrowRight
                className={compact ? "h-6 w-6" : "h-7 w-7 sm:h-8 sm:w-8"}
                strokeWidth={2.25}
                aria-hidden="true"
              />
            </button>
          </>
        ) : null}
      </div>

      {/* Single-Node Sequential Fade-Out -> Swap -> Fade-In (Zero Overlap Guaranteed) */}
      <div className="mt-2 text-center" aria-live="polite">
        <div
          className="carousel-text-fade"
          style={{
            opacity: textVisible ? 1 : 0,
            transform: textVisible
              ? "translate3d(0, 0, 0)"
              : direction === "next"
                ? "translate3d(-12px, 4px, 0)"
                : "translate3d(12px, 4px, 0)",
          }}
        >
          <h4
            className={`font-heading font-extrabold tracking-tight text-primary ${
              compact ? "text-xl sm:text-2xl" : "text-2xl sm:text-4xl"
            }`}
          >
            {displayedItem.name}
          </h4>
          <p
            className={`mt-1 font-semibold uppercase tracking-widest text-accent ${
              compact ? "text-xs" : "text-xs sm:text-sm"
            }`}
          >
            {displayedItem.role}
          </p>
        </div>

        {/* Pagination Dots + Counter */}
        {total > 1 ? (
          <div className="mt-4 flex items-center justify-center gap-3">
            <div className="flex items-center gap-1.5">
              {items.map((item, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`Tampilkan ${item.name}`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => goTo(idx)}
                    className={`h-2 cursor-pointer rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      isActive
                        ? "w-7 bg-primary"
                        : "w-2 bg-border hover:bg-text-muted/50"
                    }`}
                  />
                );
              })}
            </div>
            <span className="text-xs font-semibold tabular-nums text-text-muted">
              {safeIndex + 1} / {total}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
