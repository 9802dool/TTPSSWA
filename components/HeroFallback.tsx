import { isSectionEnabled } from "@/lib/feature-flags";

function fallbackSupportLine(): string {
  const canApply = isSectionEnabled("membershipSignup");
  const canServices = isSectionEnabled("membershipServices");
  if (canApply && canServices) {
    return "Apply online, explore member services, and meet the executive team.";
  }
  if (canApply) {
    return "Apply online and meet the executive team.";
  }
  if (canServices) {
    return "Explore member services and meet the executive team.";
  }
  return "Meet the executive team, and explore the committees and rule book.";
}

export function HeroFallback() {
  return (
    <div data-hero-fallback="" className="relative overflow-hidden bg-navy text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        aria-hidden
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgb(12 25 41) 0%, rgb(30 58 95) 50%, rgb(30 64 175 / 0.25) 100%)",
        }}
      />
      <div className="relative site-container flex min-h-[22rem] items-center py-16 sm:min-h-[26rem] sm:py-20 lg:min-h-[30rem]">
        <div className="min-w-0 text-center md:text-left">
          <p className="font-bold tracking-tight text-fluid-5xl">
            <span className="block text-[clamp(0.7rem,2vw,0.85rem)] uppercase tracking-[0.18em] text-sky-200">
              Trinidad and Tobago Police Service
            </span>
            <span className="mt-3 block text-white text-fluid-4xl">Social &amp; Welfare Association</span>
          </p>
          <p className="mx-auto mt-5 max-w-[min(100%,42rem)] text-[1em] leading-relaxed text-slate-300 md:mx-0">
            Advocacy, benefits, and community for officers. {fallbackSupportLine()}
          </p>
        </div>
      </div>
    </div>
  );
}
