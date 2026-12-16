import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import PageTransition from "@/components/PageTransition";

export const metadata = {
  title: "Sparky Music",
  description:
    "A Discord music bot with playlists, live lyrics, autoplay, 24/7 mode and premium routing bots.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />
      </head>
      <body>
        <div className="site-bg" aria-hidden="true">
          <div className="site-bg-emblem"></div>
          <div className="site-bg-shade"></div>
        </div>
        <Navbar />
        <ScrollReveal />
        <PageTransition>{children}</PageTransition>
        <Footer />
      </body>
    </html>
  );
}
