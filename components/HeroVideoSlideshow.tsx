"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  HERO_SLIDES,
  IMAGE_SLIDE_MS,
  activeHeroSlides,
  nextHeroExpiryMs,
  type HeroSlide,
} from "@/lib/hero-slides";

function usePrefersReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  return reducedMotion;
}

function HeroMedia({
  mode,
  slide,
  reducedMotion,
  priority,
}: {
  mode: "phone" | "desktop";
  slide: HeroSlide;
  reducedMotion: boolean;
  priority: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playbackFailed, setPlaybackFailed] = useState(false);
  const poster = mode === "phone" ? slide.phonePoster : slide.desktopPoster;
  const videoSrc = mode === "phone" ? slide.phoneVideo : slide.desktopVideo;
  const showVideo = Boolean(videoSrc) && !reducedMotion && !playbackFailed;

  useEffect(() => {
    setPlaybackFailed(false);
  }, [slide.id, videoSrc]);

  useEffect(() => {
    const node = videoRef.current;
    if (!node || !showVideo) return;
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    const showing = mode === "desktop" ? desktop : !desktop;
    node.muted = true;
    node.defaultMuted = true;
    if (!showing) {
      node.pause();
      return;
    }
    node.loop = true;
    void node.play().catch(() => setPlaybackFailed(true));
  }, [mode, showVideo, slide.id]);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        alt={slide.alt}
        width={mode === "phone" ? 1200 : 2560}
        height={mode === "phone" ? 1200 : 730}
        className="hero-media absolute inset-0 h-full w-full object-cover"
        decoding={priority ? "sync" : "async"}
      />
      {showVideo ? (
        <video
          ref={videoRef}
          data-hero-video=""
          className="hero-media absolute inset-0 h-full w-full object-cover"
          poster={poster}
          width={mode === "phone" ? 1200 : 2560}
          height={mode === "phone" ? 1200 : 730}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onError={() => setPlaybackFailed(true)}
        >
          <source
            src={videoSrc}
            type="video/mp4"
            media={mode === "phone" ? "(max-width: 767px)" : "(min-width: 768px)"}
          />
        </video>
      ) : null}
    </>
  );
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
  const touchStartX = useRef<number | null>(null);
  const suppressClick = useRef(false);
  const count = slides.length;
  const safeIndex = count === 0 ? 0 : ((index % count) + count) % count;
  const active = slides[safeIndex];
  const multiple = count > 1;

  useEffect(() => {
    if (!multiple || reducedMotion || !active) return;
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    const showing = mode === "desktop" ? desktop : !desktop;
    if (!showing) return;
    const duration = active.imageDurationMs ?? IMAGE_SLIDE_MS;
    const timer = window.setTimeout(() => onIndex((safeIndex + 1) % count), duration);
    return () => window.clearTimeout(timer);
  }, [active, count, mode, multiple, onIndex, reducedMotion, safeIndex]);

  function go(delta: number) {
    if (!multiple) return;
    onIndex((safeIndex + delta + count) % count);
  }

  if (!active) return null;

  return (
    <div
      className={className}
      aria-roledescription={multiple ? "slideshow" : undefined}
      aria-label={active.label}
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
              <HeroMedia
                mode={mode}
                slide={slide}
                reducedMotion={reducedMotion}
                priority={slideIndex === 0}
              />
            </a>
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
  const [slides, setSlides] = useState<HeroSlide[]>(() => HERO_SLIDES);
  const [index, setIndex] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  useLayoutEffect(() => {
    let expiryTimer = 0;
    let pollTimer = 0;

    const apply = () => {
      const now = Date.now();
      const nextSlides = activeHeroSlides(HERO_SLIDES, now);
      setSlides(nextSlides);
      setIndex((current) => (nextSlides.length === 0 ? 0 : current % nextSlides.length));
      if (nextSlides.length === 0) {
        document.documentElement.setAttribute("data-hero-expired", "1");
      } else {
        document.documentElement.removeAttribute("data-hero-expired");
      }
      window.clearTimeout(expiryTimer);
      const nextExpiry = nextHeroExpiryMs(HERO_SLIDES, now);
      if (nextExpiry !== undefined) {
        expiryTimer = window.setTimeout(apply, Math.max(0, nextExpiry - Date.now()) + 16);
      }
    };

    apply();
    pollTimer = window.setInterval(apply, 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible") apply();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", apply);
    window.addEventListener("focus", apply);
    return () => {
      window.clearTimeout(expiryTimer);
      window.clearInterval(pollTimer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", apply);
      window.removeEventListener("focus", apply);
    };
  }, []);

  if (slides.length === 0) return null;

  return (
    <div data-hero-live="">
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
    </div>
  );
}
