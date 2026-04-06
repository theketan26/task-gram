import type { Metadata } from "next";
import { Poppins, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";
import QueryProvider from "@/components/providers/QueryProvider";
import "./globals.css";

// Body font — Poppins replaces DM Sans
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

// Heading font — Plus Jakarta Sans replaces Sora
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sora",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Taskgram — Beautiful Task Management",
  description: "A glassmorphic task management app built with Next.js",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`antialiased ${poppins.variable} ${plusJakartaSans.variable}`}>
        <QueryProvider>
          {children}
          <Toaster
            position="top-right"
            expand={false}
            richColors={false}
            toastOptions={{
              classNames: {
                toast: "font-dm text-sm text-primary-text",
                title: "font-sora font-semibold",
                description: "text-primary-text/60",
              },
            }}
          />
        </QueryProvider>
        <Analytics />
      </body>
    </html>
  );
}
