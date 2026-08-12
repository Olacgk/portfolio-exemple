import "./globals.css";
import Navigation from "@/components/Navigation/Navigation";
import { ThemeProvider } from "@/components/theme-provider";

export const metadata = {
  title: "Portfolio de Théotime Chognika",
  description: "Développeur web et mobile frontend javascript react nextjs",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <Navigation />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
