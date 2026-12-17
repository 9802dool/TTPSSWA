"use client";

import { useEffect, useRef, type RefObject } from "react";
import { ChristmasSoireeFlyer } from "@/components/ChristmasSoireeFlyer";

const PHONE_SRC = "/protective-arms-monarch-competition-2027-phone.mp4";
const PHONE_POSTER = "/posters/protective-arms-monarch-competition-2027-phone.jpg";
const DESKTOP_SRC = "/protective-arms-monarch-competition-2027.mp4";
const LABEL = "Protective Arms Monarch Competition 2027";

function useMutedAutoplay(video: RefObject<HTMLVideoElement | null>) {
  useEffect(() => {
    const node = video.current;
    if (!node) return;
    node.muted = true;
    node.defaultMuted = true;
    void node.play().catch(() => {});
  }, [video]);
}

function PhoneHero() {
  const video = useRef<HTMLVideoElement>(null);
  useMutedAutoplay(video);

  return (
    <div className="relative aspect-square w-full bg-navy md:hidden" aria-label={LABEL}>
      <video
        ref={video}
        className="absolute inset-0 h-full w-full bg-navy object-contain"
        poster={PHONE_POSTER}
        width={960}
        height={960}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={LABEL}
      >
        <source src={PHONE_SRC} type="video/mp4" media="(max-width: 767px)" />
      </video>
    </div>
  );
}

function DesktopHero() {
  const video = useRef<HTMLVideoElement>(null);
  useMutedAutoplay(video);

  return (
    <div className="relative hidden aspect-[2560/730] w-full bg-navy md:block" aria-label={LABEL}>
      <video
        ref={video}
        className="absolute inset-0 h-full w-full object-cover"
        width={2560}
        height={730}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={LABEL}
      >
        <source src={DESKTOP_SRC} type="video/mp4" media="(min-width: 768px)" />
      </video>
    </div>
  );
}

export function HeroVideoSlideshow() {
  return (
    <>
      <ChristmasSoireeFlyer />
      <PhoneHero />
      <DesktopHero />
    </>
  );
}
