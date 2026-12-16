export const metadata = { title: "Frequently Asked Questions" };

const faqs = [
  {
    q: "What is Sparky Music?",
    a: "Sparky Music is a Discord music bot with playlists, live lyrics, audio filters, autoplay and a 24/7 mode.",
  },
  {
    q: "How do I add it to my server?",
    a: "Click Add Bot in the navigation and follow the Discord authorization flow.",
  },
  {
    q: "How do I play a song?",
    a: "Join a voice channel and use /play with a song name or link, or //play, or mention the bot: @Sparky play song name.",
  },
  {
    q: "Is it free?",
    a: "Core playback is free. Premium tiers unlock 24/7 mode, autoplay, a custom bot profile, no-prefix commands and extra routing bots for more simultaneous voice channels.",
  },
  {
    q: "What do the premium tiers include?",
    a: "Use /premium plans in Discord to compare the tiers. Higher tiers add routing bots so more voice channels can play at the same time.",
  },
  {
    q: "How do I report a bug or suggest a feature?",
    a: "Reach out through the Support page or join our community server.",
  },
];

export default function FAQPage() {
  return (
    <main className="main">
      <div className="commands-header">
        <h1>Frequently Asked Questions</h1>
        <p>Answers to common questions about Sparky Music.</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {faqs.map((item, i) => (
          <div key={i} className="dash-card">
            <h3 style={{ margin: "0 0 0.35rem 0", color: "var(--db-text)", fontSize: "1rem" }}>{item.q}</h3>
            <p style={{ margin: 0, color: "var(--db-muted)", fontSize: "0.92rem", lineHeight: 1.6 }}>{item.a}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
