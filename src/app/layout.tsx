import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from "@/firebase";
import { AuthModal } from "@/components/features/auth-modal";
import { ThemeProvider } from "@/components/theme-provider";
import { MainLayout } from "@/components/layout/main-layout";

export const metadata: Metadata = {
  title: "Ideation Station",
  description: "From napkin sketches to game-changing products, every great idea needs a starting point. Ideation Station is that place—a community hub for sharing, refining, and celebrating creative product ideas. What will you think of next?",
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
            <FirebaseClientProvider>
                <MainLayout>
                    {children}
                </MainLayout>
                <AuthModal />
            </FirebaseClientProvider>
            <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
