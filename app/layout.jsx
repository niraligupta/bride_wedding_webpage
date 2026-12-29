import "@fontsource/hind/400.css";
import "@fontsource/hind/600.css";
import "./globals.css";
import { wedding } from "@/lib/wedding";

export const metadata = {
  title: `${wedding.brideFirst} weds ${wedding.groomFirst}`,
  description: `${wedding.dates}, ${wedding.places}. Schedule and photos from every function.`,
  robots: { index: false, follow: false },
};

export const viewport = { themeColor: "#0c5b62" };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
