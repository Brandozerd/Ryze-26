import type { Metadata } from "next";
import Script from "next/script";
import { Archivo, DM_Sans } from "next/font/google";
import "./globals.css";

const display = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const body = DM_Sans({
  variable: "--font-dm",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Format Forge — practice the test you actually take",
  description:
    "Paste questions in any format. Format Forge learns the shape, writes original practice questions, and checks each one before you see it.",
};

const THEME_SCRIPT = `try{var m={"espresso":"#f2dc88","cool":"#c9ddd4","midnight":"#23202b"};var t=localStorage.getItem("ff-theme");if(m[t]){document.documentElement.dataset.theme=t;var e=document.querySelector('meta[name="theme-color"]');if(e)e.setAttribute("content",m[t])}var z=localStorage.getItem("ff-text");if(z==="lg"||z==="xl")document.documentElement.dataset.text=z}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="espresso"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <head>
        <meta name="theme-color" content="#f2dc88" />
      </head>
      <body className="min-h-full flex flex-col">
        <Script id="ff-theme-init" strategy="beforeInteractive">
          {THEME_SCRIPT}
        </Script>
        {children}
      </body>
    </html>
  );
}
