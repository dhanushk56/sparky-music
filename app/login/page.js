import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/currentUser";

export const metadata = { title: "Login" };

export default async function LoginPage({ searchParams }) {
  const user = await getCurrentUser();
  if (user) {
    redirect("/reviews");
  }

  return (
    <main className="min-h-screen flex items-center justify-center relative overflow-hidden bg-transparent px-4">
      <div className="absolute inset-0 bg-gradient-to-br from-gold-primary/[0.06] via-transparent to-gold-secondary/[0.03]"></div>
      <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
      <div className="absolute top-20 -right-20 w-96 h-96 bg-gold-primary/[0.06] rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 -left-20 w-80 h-80 bg-gold-secondary/[0.04] rounded-full blur-3xl"></div>

      <div
        className="relative z-10 w-full max-w-[420px] glass-card rounded-[2rem] p-8 sm:p-10 text-center transition-all duration-500"
        style={{ animation: "cardIn 0.65s var(--ease-smooth)" }}
      >
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-gold-primary to-gold-secondary flex items-center justify-center text-[#1c1726] font-orbitron font-bold text-2xl">
          S
        </div>
        <h1 className="font-orbitron font-bold text-2xl sm:text-3xl text-[#f0ecf5] mb-2">
          Sign in
        </h1>
        <p className="text-[#aaa4b8] text-sm sm:text-base mb-8">
          Sign in with Discord to write reviews and control Sparky from the dashboard.
        </p>

        {searchParams?.error && (
          <div className="mb-6 rounded-xl border border-red-400/30 bg-red-400/10 text-red-400 text-sm px-4 py-3">
            {searchParams.error === "auth_failed"
              ? "Something went wrong signing you in. Please try again."
              : "Please sign in to continue."}
          </div>
        )}

        <a
          href="/api/auth/login"
          className="w-full inline-flex items-center justify-center gap-3 rounded-xl bg-[#6572d4] hover:bg-[#5663bf] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px hover:shadow-[0_8px_24px_rgba(101,114,212,0.3)] text-white font-semibold px-6 py-3.5 text-base"
        >
          <svg width="22" height="22" viewBox="0 0 127.14 96.36" fill="currentColor" aria-hidden="true">
            <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z"/>
          </svg>
          Continue with Discord
        </a>

        <p className="text-[#8a8499] text-xs mt-6">
          By continuing, you agree to our{" "}
          <a href="/terms" className="text-gold-primary hover:underline">Terms</a> and{" "}
          <a href="/privacy" className="text-gold-primary hover:underline">Privacy Policy</a>.
        </p>
      </div>
    </main>
  );
}
