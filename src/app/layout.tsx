import type { Metadata, Viewport } from "next";
import { Press_Start_2P, VT323 } from "next/font/google";
import "./globals.css";

const title = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-title",
});

const text = VT323({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-text",
});

export const metadata: Metadata = {
  title: "Kent Tasic | Web and mobile developer",
  description:
    "Portfolio of Kent Edilbert T. Tasic, a web and mobile developer from Bohol, Philippines.",
};

export const viewport: Viewport = { themeColor: "#2a8fe0" };

// Runs before the page is painted, so night mode never flashes white first.
const pickTheme = `(function(){var t;try{t=localStorage.getItem("kent-theme")}catch(e){}
if(t!=="day"&&t!=="night")t=matchMedia("(prefers-color-scheme: dark)").matches?"night":"day";
document.documentElement.dataset.theme=t})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${title.variable} ${text.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: pickTheme }} />
        {children}
      </body>
    </html>
  );
}
