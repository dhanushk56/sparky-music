export const metadata = { title: "Legal - Privacy Policy" };

export default async function PrivacyPage() {
  return (
    <>
      <main className="main">
        <div className="policy-content">
          <h2 style={{ color: "var(--db-text)", marginBottom: "1.5rem" }}>Privacy Policy</h2>
          <p><strong>Last updated:</strong> September 2026</p>
          <p>Sparky Music respects your privacy. This Privacy Policy explains how we collect, use, and protect your data.</p>
          <ol>
            <li><strong>Data We Collect:</strong> We collect server IDs, user IDs, voice channel IDs, your saved playlists, premium and no-prefix status, and per-server settings such as the prefix. The bot reads message content only to detect its commands.</li>
            <li><strong>How We Use Data:</strong> Data is used solely to provide the Bot&apos;s functionality, including music playback, playlists, 24/7 mode, premium features and your preferences.</li>
            <li><strong>Data Storage:</strong> Data is stored securely in JSON files or databases. No data is shared with third parties except as required by law.</li>
            <li><strong>Your Rights:</strong> You may request deletion of your data at any time by contacting us through our support server.</li>
            <li><strong>Data Retention:</strong> We retain data for as long as the Bot is in your server. Kicking the Bot from your server stops further collection; contact us to have stored data deleted.</li>
            <li><strong>Changes to Policy:</strong> We may update this Privacy Policy from time to time. Continued use of the Bot constitutes acceptance of the updated Policy.</li>
            <li><strong>Contact:</strong> For privacy concerns, please join our support server.</li>
          </ol>
          <p>By using Sparky Music, you consent to the collection and use of your data as described in this Privacy Policy.</p>
        </div>
      </main>
    </>
  );
}
