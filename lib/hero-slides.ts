/**
 * Homepage hero flyers, newest first. Prepend the next flyer to this list.
 * A slide leaves the rotation at hideAt, including video slides.
 */

export const IMAGE_SLIDE_MS = 7000;

/** America/Port_of_Spain stays UTC-4. Semi-finals drop at the first moment of 10 Jan 2027. */
export const SEMIFINALS_HIDE_AT = "2027-01-10T00:00:00-04:00";
export const SEMIFINALS_HIDE_AT_MS = Date.parse(SEMIFINALS_HIDE_AT);

export const SEMIFINALS_ALT =
  "Protective Arms Monarch Competition 2027 Semi-Finals, January 9, 2027, Police Mess, Long Circular Road, St. James. Gates open 6 PM, show starts 7 PM sharp. Tickets $100. For more info: Ms John 798-5562, Ms Brown 794-1686.";

export type HeroSlide = {
  id: string;
  label: string;
  alt: string;
  /** Full original flyer opened when the slide is tapped. */
  href: string;
  phonePoster: string;
  desktopPoster: string;
  /** Optional looping muted video. Leave unset to show the still posters. */
  phoneVideo?: string;
  desktopVideo?: string;
  /** ISO-8601 instant. The slide is removed once this time is reached. */
  hideAt?: string;
  imageDurationMs?: number;
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "protective-arms-semifinals-2027",
    label: "Protective Arms Monarch Competition 2027 Semi-Finals",
    alt: SEMIFINALS_ALT,
    href: "/events/protective-arms-semifinals.jpg",
    phonePoster: "/events/protective-arms-semifinals-phone.jpg",
    desktopPoster: "/events/protective-arms-semifinals-desktop.jpg",
    phoneVideo: "/events/protective-arms-semifinals-phone-loop.mp4",
    desktopVideo: "/events/protective-arms-semifinals-desktop-loop.mp4",
    hideAt: SEMIFINALS_HIDE_AT,
    imageDurationMs: IMAGE_SLIDE_MS,
  },
];

export function slideHideAtMs(slide: HeroSlide): number | undefined {
  if (!slide.hideAt) return undefined;
  const ms = Date.parse(slide.hideAt);
  return Number.isFinite(ms) ? ms : undefined;
}

export function isSlideActive(slide: HeroSlide, nowMs: number): boolean {
  const hideAtMs = slideHideAtMs(slide);
  return hideAtMs === undefined || nowMs < hideAtMs;
}

export function activeHeroSlides(slides: readonly HeroSlide[], nowMs: number): HeroSlide[] {
  return slides.filter((slide) => isSlideActive(slide, nowMs));
}

export function nextHeroExpiryMs(slides: readonly HeroSlide[], nowMs: number): number | undefined {
  let next: number | undefined;
  for (const slide of slides) {
    const hideAtMs = slideHideAtMs(slide);
    if (hideAtMs === undefined || hideAtMs <= nowMs) continue;
    if (next === undefined || hideAtMs < next) next = hideAtMs;
  }
  return next;
}

export function heroHasActiveSlides(slides: readonly HeroSlide[], nowMs: number): boolean {
  return activeHeroSlides(slides, nowMs).length > 0;
}

/** Earliest hide time still in the future, or the latest hide time if all have passed. */
export function heroExpiryDeadlines(slides: readonly HeroSlide[] = HERO_SLIDES): number[] {
  return slides
    .map(slideHideAtMs)
    .filter((ms): ms is number => ms !== undefined)
    .sort((a, b) => a - b);
}

/**
 * Runs in the document before first paint so a cached homepage cannot flash an
 * expired flyer. Keep this in sync with HERO_SLIDES hideAt values.
 */
export function heroExpiryBootScript(slides: readonly HeroSlide[] = HERO_SLIDES): string {
  const payload = slides.map((slide) => slideHideAtMs(slide) ?? null);
  return `(function(){try{var d=${JSON.stringify(payload)};var n=Date.now();var live=d.length===0;for(var i=0;i<d.length;i++){var h=d[i];if(h==null||n<h){live=true;break;}}if(!live){document.documentElement.setAttribute("data-hero-expired","1");}}catch(e){}})();`;
}
