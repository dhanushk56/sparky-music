import Link from "next/link";

export const metadata = { title: "Our Partners" };

const partners = [];

export default function PartnersPage() {
  return (
    <div className="landing-root">
      <section className="min-h-[40vh] flex items-center relative overflow-hidden bg-transparent pt-32 pb-16">
        <div className="absolute inset-0 bg-gradient-to-br from-gold-primary/[0.04] via-transparent to-gold-secondary/[0.02]"></div>
        <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
        <div className="absolute top-10 -right-20 w-96 h-96 bg-gold-primary/[0.06] rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 -left-20 w-80 h-80 bg-gold-secondary/[0.04] rounded-full blur-3xl"></div>

        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold-primary/[0.08] border border-gold-primary/[0.18] text-gold-primary font-mono text-sm mb-6 uppercase tracking-widest">
            <i className="fas fa-star"></i> Special
          </div>
          <h1 className="text-4xl md:text-5xl font-orbitron font-bold text-[#f0ecf5] mb-5">
            Our <span className="gradient-text">Partners</span>
          </h1>
          <p className="text-lg text-[#aaa4b8] max-w-2xl mx-auto leading-relaxed">
            Trusted services we recommend alongside Sparky Music to help you run your community and infrastructure.
          </p>
        </div>
      </section>

      <section className="pb-24 relative bg-[#121019]/55">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(183,168,214,0.05)_0%,transparent_50%)]"></div>
        <div className="container mx-auto px-4 relative z-10">
          {partners.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {partners.map((partner, i) => (
                <div key={i} className="relative group scroll-reveal-card">
                  <div className="relative overflow-hidden bg-white/[0.03] backdrop-blur-2xl border border-gold-primary/15 rounded-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:border-gold-primary/30 group-hover:-translate-y-0.5">
                    <div className="relative">
                      <img
                        src={partner.banner}
                        alt={`${partner.name} banner`}
                        className="w-full h-44 object-cover"
                      />
                      <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-gold-primary text-[#1c1726] text-xs font-bold uppercase tracking-wide shadow-[0_3px_12px_rgba(120,104,158,0.22)]">
                        {partner.tag}
                      </span>
                    </div>
                    <div className="p-8">
                      <h3 className="text-2xl font-orbitron font-bold text-[#f0ecf5] mb-3">
                        {partner.name}
                      </h3>
                      <p className="text-[#aaa4b8] text-sm leading-relaxed mb-6">
                        {partner.description}
                      </p>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <a
                          href={partner.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary flex-1 flex items-center justify-center gap-2"
                        >
                          <i className="fas fa-globe"></i> Website
                        </a>
                        <a
                          href={partner.discord}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary flex-1 flex items-center justify-center gap-2"
                        >
                          <i className="fab fa-discord"></i> Discord
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-[#aaa4b8]">No featured partners right now.</p>
          )}

          <div className="text-center mt-16">
            <p className="text-[#8a8499] text-sm mb-4">Want to partner with Sparky Music?</p>
            <Link href="/support" className="btn-secondary inline-flex items-center gap-2 px-8 py-4">
              <i className="fas fa-handshake"></i> Get in Touch
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
