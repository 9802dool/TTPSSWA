import { afterEach, describe, expect, it, vi } from "vitest";
import {
  HERO_SLIDES,
  SEMIFINALS_HIDE_AT,
  SEMIFINALS_HIDE_AT_MS,
  activeHeroSlides,
  heroExpiryBootScript,
  heroHasActiveSlides,
  isSlideActive,
  nextHeroExpiryMs,
  type HeroSlide,
} from "@/lib/hero-slides";

const sample: HeroSlide = {
  id: "sample",
  label: "Sample",
  alt: "Sample flyer",
  href: "/events/sample.jpg",
  phonePoster: "/events/sample-phone.jpg",
  desktopPoster: "/events/sample-desktop.jpg",
  hideAt: SEMIFINALS_HIDE_AT,
};

afterEach(() => {
  vi.useRealTimers();
});

describe("hero slide expiry", () => {
  it("keeps the semi-finals flyer through the end of 9 Jan 2027 Trinidad time", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-09T23:59:59.999-04:00"));
    expect(isSlideActive(sample, Date.now())).toBe(true);
    expect(heroHasActiveSlides(HERO_SLIDES, Date.now())).toBe(true);
    expect(activeHeroSlides(HERO_SLIDES, Date.now()).map((slide) => slide.id)).toEqual([
      "protective-arms-semifinals-2027",
    ]);
  });

  it("removes the flyer at 2027-01-10T00:00:00-04:00", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-10T00:00:00-04:00"));
    expect(Date.now()).toBe(SEMIFINALS_HIDE_AT_MS);
    expect(isSlideActive(sample, Date.now())).toBe(false);
    expect(activeHeroSlides(HERO_SLIDES, Date.now())).toEqual([]);
    expect(heroHasActiveSlides(HERO_SLIDES, Date.now())).toBe(false);
  });

  it("stays removed after the cutoff, including a later background-tab wake", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-10T00:00:01-04:00"));
    expect(activeHeroSlides(HERO_SLIDES, Date.now())).toEqual([]);
    vi.setSystemTime(new Date("2027-01-11T08:00:00-04:00"));
    expect(activeHeroSlides(HERO_SLIDES, Date.now())).toEqual([]);
  });

  it("reports the next cutoff while the flyer is still live", () => {
    const before = Date.parse("2026-12-30T12:00:00-04:00");
    expect(nextHeroExpiryMs(HERO_SLIDES, before)).toBe(SEMIFINALS_HIDE_AT_MS);
    expect(nextHeroExpiryMs(HERO_SLIDES, SEMIFINALS_HIDE_AT_MS)).toBeUndefined();
  });

  it("expires video slides with the same hideAt rule", () => {
    const videoSlide: HeroSlide = {
      ...sample,
      phoneVideo: "/events/sample-phone.mp4",
      desktopVideo: "/events/sample-desktop.mp4",
    };
    expect(isSlideActive(videoSlide, SEMIFINALS_HIDE_AT_MS - 1)).toBe(true);
    expect(isSlideActive(videoSlide, SEMIFINALS_HIDE_AT_MS)).toBe(false);
  });

  it("boot script marks the document expired only after the cutoff", () => {
    const script = heroExpiryBootScript(HERO_SLIDES);
    const run = (now: number) => {
      const attrs = new Map<string, string>();
      const documentElement = {
        setAttribute(name: string, value: string) {
          attrs.set(name, value);
        },
      };
      const DateMock = { now: () => now };
      // eslint-disable-next-line no-new-func
      const fn = new Function("document", "Date", script);
      fn({ documentElement }, DateMock);
      return attrs.get("data-hero-expired");
    };

    expect(run(SEMIFINALS_HIDE_AT_MS - 1)).toBeUndefined();
    expect(run(SEMIFINALS_HIDE_AT_MS)).toBe("1");
    expect(run(SEMIFINALS_HIDE_AT_MS + 60_000)).toBe("1");
  });
});
