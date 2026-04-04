import type { Metadata } from "next";
import { Toaster } from "sonner";
import QueryProvider from "@/components/providers/QueryProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Taskgram — Beautiful Task Management",
  description: "A glassmorphic task management app built with Next.js",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <QueryProvider>
          {children}
          <Toaster
            position="top-right"
            expand={false}
            richColors={false}
            toastOptions={{
              classNames: {
                toast: "font-dm text-sm text-[#134e4a]",
                title: "font-sora font-semibold",
                description: "text-[#134e4a]/60",
              },
            }}
          />
        </QueryProvider>
      </body>
    </html>
  );
}
