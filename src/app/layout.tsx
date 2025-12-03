import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";
import { MainLayout } from "@/components/layout/main-layout";

export const metadata: Metadata = {
  title: "Feedback Form",
  description: "A community hub for sharing, refining, and celebrating creative product ideas. What will you think of next?",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
            <MainLayout>
                {children}
            </MainLayout>
            <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
