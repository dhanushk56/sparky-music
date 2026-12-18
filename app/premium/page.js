import Link from "next/link";

// Flip this flag to true when Sparky Premium opens to everyone.
const PREMIUM_LIVE = false;

export const metadata = { title: "Premium" };

const TIERS = [
  {
    name: "Tier I",
    icon: "fa-moon",
    tagline: "Keep the music running.",
    features: [
      "Everything in the free bot",
      "24/7 mode in your voice channel",
      "Autoplay when the queue runs out",
    ],
  },
  {
    name: "Tier II",
    icon: "fa-sliders",
    tagline: "Make Sparky yours.",
    badge: "Custom profile",
    features: [
      "Everything in Tier I",
      "Custom bot avatar, banner and bio",
      "No-prefix commands",
      "Extra server prefixes",
      "Extra routing bots",
    ],
  },
  {
    name: "Tier III",
    icon: "fa-tower-broadcast",
    tagline: "Built for busy servers.",
    features: [
      "Everything in Tier II",
      "More routing bots",
      "More voice channels playing at once",
    ],
  },
];

function PremiumGate() {
  return (
    <main className="main" style={{ maxWidth: "860px" }}>
      <section className="glass-card relative overflow-hidden rounded-[1.75rem] px-6 py-14 sm:px-12 sm:py-20 text-center">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(183,168,214,0.12),transparent_58%)]"></div>
        <div className="relative">
          <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-gold-primary/25 bg-gold-primary/[0.08]">
            <i className="fas fa-lock text-3xl text-gold-primary" aria-hidden="true"></i>
            <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border border-gold-primary/25 bg-[#191522]">
              <i className="fas fa-hammer text-xs text-gold-primary" aria-hidden="true"></i>
            </span>
          </div>
          <div className="badge mb-4">
            <i className="fas fa-circle text-[0.45rem]" aria-hidden="true"></i>
            Building Now
          </div>
          <h1 className="mb-4 text-3xl font-orbitron font-bold text-[#f0ecf5] sm:text-4xl">
            Sparky Premium is on the way.
          </h1>
          <p className="mx-auto mb-8 max-w-xl text-base leading-relaxed text-[#aaa4b8] sm:text-lg">
            We are building the premium page and its plans. Check back soon when it opens.
          </p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/" className="btn btn-primary w-full sm:w-auto">
              Back to Home
            </Link>
            <Link href="/commands" className="btn btn-secondary w-full sm:w-auto">
              Browse Commands
            </Link>
          </div>
          <p className="mt-6 text-sm text-[#8a8499]">
            All core music commands stay free.
          </p>
        </div>
      </section>
    </main>
  );
}

function PremiumPage() {
  return (
    <main className="main">
      <section className="pb-12 pt-4 text-center">
        <div className="logo-emblem mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full font-orbitron text-2xl font-bold">
          S
        </div>
        <div className="badge mb-4">
          <i className="fas fa-crown" aria-hidden="true"></i>
          Sparky Premium
        </div>
        <h1 className="mb-4 text-3xl font-orbitron font-bold text-[#f0ecf5] sm:text-4xl">
          More music. <span className="gradient-text">More control.</span>
        </h1>
        <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#aaa4b8] sm:text-lg">
          Premium adds 24/7 mode, autoplay, a custom bot profile, no-prefix commands
          and extra routing bots for busy servers.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {TIERS.map((tier) => (
          <article key={tier.name} className="glass-card flex flex-col rounded-2xl p-6 sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold-primary/15 bg-gold-primary/[0.08]">
                <i className={`fas ${tier.icon} text-lg text-gold-primary`} aria-hidden="true"></i>
              </div>
              {tier.badge && (
                <span className="rounded-full border border-gold-primary/20 bg-gold-primary/[0.08] px-3 py-1 text-xs font-semibold text-gold-primary">
                  {tier.badge}
                </span>
              )}
            </div>
            <h2 className="mb-1 text-xl font-orbitron font-bold text-[#f0ecf5]">{tier.name}</h2>
            <p className="mb-5 text-sm text-[#8a8499]">{tier.tagline}</p>
            <ul className="flex flex-1 flex-col gap-3">
              {tier.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#c4bfce]">
                  <i className="fas fa-check mt-1 text-xs text-gold-primary" aria-hidden="true"></i>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="glass-card mt-8 rounded-2xl p-7 text-center sm:p-10">
        <h2 className="mb-3 text-2xl font-orbitron font-bold text-[#f0ecf5]">
          Compare plans in Discord.
        </h2>
        <p className="mx-auto mb-7 max-w-xl text-sm leading-relaxed text-[#aaa4b8] sm:text-base">
          Use <code>/premium plans</code> or <code>//premplans</code> to see your server&apos;s options.
          Pricing and availability will be shared at launch.
        </p>
        <Link href="/invite" className="btn btn-primary inline-flex items-center justify-center gap-2">
          <i className="fab fa-discord text-lg" aria-hidden="true"></i>
          Add Sparky to Discord
        </Link>
      </section>
    </main>
  );
}

export default function PremiumRoute() {
  return PREMIUM_LIVE ? <PremiumPage /> : <PremiumGate />;
}
