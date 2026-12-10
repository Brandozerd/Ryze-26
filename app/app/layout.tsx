import "./globals.css";
export const metadata = { title: "Teach-Back" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
