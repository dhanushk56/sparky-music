import Link from "next/link";

export const metadata = { title: "Premium" };

// Add your own price to each tier, for example: price: "$5 / month".
// Leave price empty to show "Ask in Discord".
const TIERS = [
  {
    name: "Tier I",
    icon: "fa-moon",
    tagline: "Keep the music running.",
    price: "",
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
    price: "",
    features: [
      "Everything in Tier I",
      "Custom bot avatar, banner and bio",
      "Server-level no-prefix commands",
    ],
  },
  {
    name: "Tier III",
    icon: "fa-tower-broadcast",
    tagline: "Built for busy servers.",
    price: "",
    features: [
      "Everything in Tier II",
      "Up to 2 additional routing bots",
    ],
  },
  {
    name: "Tier IV",
    icon: "fa-headset",
    tagline: "For the biggest communities.",
    badge: "Priority support",
    price: "",
    features: [
      "Everything in Tier III",
      "Up to 4 additional routing bots",
      "Priority customer support",
    ],
  },
];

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
          Premium adds 24/7 mode, autoplay, a custom bot profile, server-level no-prefix
          commands and additional routing bots. Tier IV also adds priority customer support.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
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
            <p className="mb-4 text-sm text-[#8a8499]">{tier.tagline}</p>
            <p className="mb-5 font-orbitron text-lg font-bold text-gold-primary">
              {tier.price || "Ask in Discord"}
            </p>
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
          Ask in Discord for pricing on your server.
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
  return <PremiumPage />;
}
