"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const FLYER_SRC = "/events/christmas-soiree-2026.jpg";
const FLYER_WIDTH = 1122;
const FLYER_HEIGHT = 1402;

/** First moment of 24 Dec 2026 in Trinidad (UTC-4). Visible through 23 Dec. */
const HIDE_AT_MS = Date.parse("2026-12-24T00:00:00-04:00");

const ALT =
  "TTPSSWA Christmas Cocktail Soirée, Wednesday 23 December 2026 at 7:00 PM, Police Credit Union Auditorium, Barataria. $200 single, $300 couples.";

export function ChristmasSoireeFlyer() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (Date.now() >= HIDE_AT_MS) setVisible(false);
  }, []);

  if (!visible) return null;

  return (
    <div className="bg-navy px-3 pb-3 pt-3 md:hidden">
      <a
        href={FLYER_SRC}
        target="_blank"
        rel="noopener noreferrer"
        className="block overflow-hidden rounded-xl"
      >
        <Image
          src={FLYER_SRC}
          alt={ALT}
          width={FLYER_WIDTH}
          height={FLYER_HEIGHT}
          sizes="100vw"
          className="h-auto w-full"
        />
      </a>
    </div>
  );
}
