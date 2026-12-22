import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Only UI — Make your website NOT-ORDINARY",
  description:
    "Production-ready shadcn/ui sections, blocks, illustrations and isometric art for SaaS and startup sites.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
