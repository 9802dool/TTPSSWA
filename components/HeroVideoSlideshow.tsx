"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const IMAGE_SLIDE_MS = 7000;
/** Longer than either Protective Arms cut, so a missed `ended` event still advances. */
const VIDEO_SLIDE_FALLBACK_MS = 20000;

/**
 * America/Port_of_Spain is UTC-4 all year. The Soirée stays through 23 Dec 2026
 * and drops out at the first moment of 24 Dec there.
 */
const SOIREE_HIDE_AT_MS = Date.parse("2026-12-24T00:00:00-04:00");

const SOIREE_ALT =
  "TTPSSWA Christmas Cocktail Soirée, Wednesday 23 December 2026 at 7:00 PM, Police Credit Union Auditorium, Barataria. $200 single, $300 couples.";

type ImageSlide = {
  id: string;
  kind: "image";
  label: string;
  src: string;
  alt: string;
  href: string;
  width: number;
  height: number;
  durationMs: number;
  /** Epoch ms. The slide is removed once this instant is reached. */
  hideAtMs?: number;
};

type VideoSlide = {
  id: string;
  kind: "video";
  label: string;
  phoneSrc: string;
  phonePoster: string;
  phoneWidth: number;
  phoneHeight: number;
  desktopSrc: string;
  desktopWidth: number;
  desktopHeight: number;
};

type HeroSlide = ImageSlide | VideoSlide;

/**
 * Newest flyer first. Prepend the next flyer to this list.
 * Image slides can set hideAtMs to leave the rotation on their own.
 */
const HERO_SLIDES: HeroSlide[] = [
  {
    id: "christmas-soiree-2026",
    kind: "image",
    label: "Christmas Cocktail Soirée",
    src: "/events/christmas-soiree-2026.jpg",
    alt: SOIREE_ALT,
    href: "/events/christmas-soiree-2026.jpg",
    width: 1122,
    height: 1402,
    durationMs: IMAGE_SLIDE_MS,
    hideAtMs: SOIREE_HIDE_AT_MS,
  },
  {
    id: "protective-arms-2027",
    kind: "video",
    label: "Protective Arms Monarch Competition 2027",
    phoneSrc: "/protective-arms-monarch-competition-2027-phone.mp4",
    phonePoster: "/posters/protective-arms-monarch-competition-2027-phone.jpg",
    phoneWidth: 960,
    phoneHeight: 960,
    desktopSrc: "/protective-arms-monarch-competition-2027.mp4",
    desktopWidth: 2560,
    desktopHeight: 730,
  },
];

function slidesForNow(now: number): HeroSlide[] {
  return HERO_SLIDES.filter((slide) => slide.kind !== "image" || slide.hideAtMs === undefined || now < slide.hideAtMs);
}

function HeroFrame({
  mode,
  slides,
  index,
  onIndex,
  reducedMotion,
  className,
}: {
  mode: "phone" | "desktop";
  slides: HeroSlide[];
  index: number;
  onIndex: (next: number) => void;
  reducedMotion: boolean;
  className: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStartX = useRef<number | null>(null);
  const suppressClick = useRef(false);
  const count = slides.length;
  const safeIndex = count === 0 ? 0 : index % count;
  const active = slides[safeIndex];
  const multiple = count > 1;

  useEffect(() => {
    const node = videoRef.current;
    if (!node) return;
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    const showing = mode === "desktop" ? desktop : !desktop;
    const playVideo = showing && active?.kind === "video" && !reducedMotion;
    node.muted = true;
    node.defaultMuted = true;
    if (!playVideo) {
      node.pause();
      return;
    }
    node.loop = !multiple;
    node.currentTime = 0;
    void node.play().catch(() => {});
  }, [active, mode, multiple, reducedMotion, safeIndex]);

  useEffect(() => {
    if (!multiple || reducedMotion || !active || active.kind !== "image") return;
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    const showing = mode === "desktop" ? desktop : !desktop;
    if (!showing) return;
    const timer = window.setTimeout(() => onIndex((safeIndex + 1) % count), active.durationMs);
    return () => window.clearTimeout(timer);
  }, [active, count, mode, multiple, onIndex, reducedMotion, safeIndex]);

  useEffect(() => {
    if (!multiple || reducedMotion || !active || active.kind !== "video") return;
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    const showing = mode === "desktop" ? desktop : !desktop;
    if (!showing) return;
    const timer = window.setTimeout(() => onIndex((safeIndex + 1) % count), VIDEO_SLIDE_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [active, count, mode, multiple, onIndex, reducedMotion, safeIndex]);

  function go(delta: number) {
    if (!multiple) return;
    onIndex((safeIndex + delta + count) % count);
  }

  return (
    <div
      className={className}
      aria-roledescription={multiple ? "slideshow" : undefined}
      aria-label={active?.label}
      onTouchStart={(event) => {
        if (!multiple) return;
        touchStartX.current = event.changedTouches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        if (!multiple || touchStartX.current === null) return;
        const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) < 48) return;
        suppressClick.current = true;
        go(delta < 0 ? 1 : -1);
      }}
    >
      {slides.map((slide, slideIndex) => {
        const showing = slideIndex === safeIndex;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${
              showing ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            aria-hidden={!showing}
          >
            {slide.kind === "image" ? (
              <a
                href={slide.href}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0 block"
                onClick={(event) => {
                  if (!suppressClick.current) return;
                  event.preventDefault();
                  suppressClick.current = false;
                }}
              >
                <Image
                  src={slide.src}
                  alt=""
                  fill
                  sizes="100vw"
                  className="scale-110 object-cover blur-2xl"
                  aria-hidden
                />
                <span className="absolute inset-0 bg-navy/55" aria-hidden />
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  sizes="100vw"
                  className="object-contain pb-8"
                  priority={slideIndex === 0}
                />
              </a>
            ) : (
              <video
                ref={videoRef}
                className={
                  mode === "phone"
                    ? "absolute inset-0 h-full w-full bg-navy object-contain"
                    : "absolute inset-0 h-full w-full object-cover"
                }
                poster={mode === "phone" ? slide.phonePoster : undefined}
                width={mode === "phone" ? slide.phoneWidth : slide.desktopWidth}
                height={mode === "phone" ? slide.phoneHeight : slide.desktopHeight}
                muted
                playsInline
                preload="metadata"
                aria-label={slide.label}
                onEnded={() => {
                  if (multiple && !reducedMotion) onIndex((slideIndex + 1) % count);
                }}
              >
                <source
                  src={mode === "phone" ? slide.phoneSrc : slide.desktopSrc}
                  type="video/mp4"
                  media={mode === "phone" ? "(max-width: 767px)" : "(min-width: 768px)"}
                />
              </video>
            )}
          </div>
        );
      })}
      {multiple ? (
        <div className="absolute inset-x-0 bottom-2 z-10 flex items-center justify-center gap-2">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Show ${slide.label}`}
              aria-current={slideIndex === safeIndex ? "true" : undefined}
              className="flex h-6 w-6 items-center justify-center"
              onClick={() => onIndex(slideIndex)}
            >
              <span
                className={`h-2 w-2 rounded-full ${slideIndex === safeIndex ? "bg-white" : "bg-white/45"}`}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function HeroVideoSlideshow() {
  const [slides, setSlides] = useState<HeroSlide[]>(HERO_SLIDES);
  const [index, setIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setSlides(slidesForNow(Date.now()));
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  return (
    <>
      <HeroFrame
        mode="phone"
        slides={slides}
        index={index}
        onIndex={setIndex}
        reducedMotion={reducedMotion}
        className="relative aspect-square w-full overflow-hidden bg-navy md:hidden"
      />
      <HeroFrame
        mode="desktop"
        slides={slides}
        index={index}
        onIndex={setIndex}
        reducedMotion={reducedMotion}
        className="relative hidden aspect-[2560/730] w-full overflow-hidden bg-navy md:block"
      />
    </>
  );
}
