import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const display = localFont({ src: [{ path: "../fonts/SofiaSansExtraCondensed-Bold.ttf", weight: "700" }, { path: "../fonts/SofiaSansExtraCondensed-Black.ttf", weight: "900" }], variable: "--display" });
const body = localFont({ src: [{ path: "../fonts/SairaCondensed-Medium.ttf", weight: "500" }, { path: "../fonts/SairaCondensed-Bold.ttf", weight: "700" }], variable: "--body" });

export const metadata: Metadata = {
  metadataBase: new URL("https://street50gaming.vercel.app"),
  openGraph: { title: "Street50", description: "Sumqayıt küçələrində sürüş oyunu. Windows və Android üçün pulsuz.", images: [{ url: "/img/paylas.jpg", width: 1200, height: 630 }], locale: "az_AZ", type: "website" },
  title: "Street50: Sumqayıt küçələrində sürüş oyunu",
  description: "Sumqayıtın küçələrində tək və ya dostlarınızla birlikdə maşın sürün. Windows və Android üçün pulsuz yükləyin.",
};
export const viewport: Viewport = { themeColor: "#14202b" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="az" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
