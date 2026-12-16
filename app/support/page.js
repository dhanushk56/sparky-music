import Link from "next/link";

// Replace with your actual support server invite
const SUPPORT_SERVER = "";
const EMAIL = "";

export default function SupportPage() {
  return (
    <main className="main" style={{ maxWidth: "700px", margin: "0 auto" }}>
      <div className="hero" style={{ padding: "2rem 0" }}>
        <h1>Support</h1>
        <p style={{ color: "var(--db-muted)" }}>
          Have a question or need help? Choose an option below.
        </p>
      </div>

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.75rem" }}>
          <i className="fas fa-shield-halved" style={{ fontSize: "1.5rem", color: "var(--db-gold)" }}></i>
          <div>
            <h3 style={{ color: "var(--db-text)", margin: 0 }}>Join our Discord Server</h3>
            <p style={{ color: "var(--db-muted)", margin: "0.25rem 0 0 0", fontSize: "0.9rem" }}>
              Get live help from the community and developers.
            </p>
          </div>
        </div>
        <a href={SUPPORT_SERVER} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
          Join Support Server
        </a>
      </div>

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.75rem" }}>
          <i className="fas fa-envelope" style={{ fontSize: "1.5rem", color: "var(--db-gold)" }}></i>
          <div>
            <h3 style={{ color: "var(--db-text)", margin: 0 }}>Email Us</h3>
            <p style={{ color: "var(--db-muted)", margin: "0.25rem 0 0 0", fontSize: "0.9rem" }}>
              For business inquiries or direct support.
            </p>
          </div>
        </div>
        <a href={`mailto:${EMAIL}`} className="btn btn-secondary">
          Send Email
        </a>
      </div>

      <div className="dash-card">
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.75rem" }}>
          <i className="fas fa-book" style={{ fontSize: "1.5rem", color: "var(--db-gold)" }}></i>
          <div>
            <h3 style={{ color: "var(--db-text)", margin: 0 }}>Documentation</h3>
            <p style={{ color: "var(--db-muted)", margin: "0.25rem 0 0 0", fontSize: "0.9rem" }}>
              See every music command and what it does.
            </p>
          </div>
        </div>
        <Link href="/commands" className="btn btn-secondary">
          View Commands
        </Link>
      </div>
    </main>
  );
}
