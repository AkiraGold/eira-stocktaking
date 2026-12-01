import { Archivo, Manrope } from "next/font/google";
import "./globals.css";
import AuthGuard from "@/components/AuthGuard";
import InventuraGuard from "@/components/InventuraGuard";
import BottomNav from "@/components/organisms/BottomNav";
import OfflineBoot from "@/offline/OfflineBoot";
import ConnectionStatus from "@/components/organisms/ConnectionStatus";
import ThemeBoot from "@/components/ThemeBoot";
import { brandThemeStyle } from "@/utils/brandTheme";

const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-archivo",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata = {
  title: "EIRA Stocktaking",
  description: "Inventura majetku",
};

export const dynamic = "force-dynamic";

/** Prevents theme flash before React hydrates. */
const themeInitScript = `(function(){try{var t=localStorage.getItem("settings_theme");var r=document.documentElement;if(t==="light"||t==="dark")r.setAttribute("data-theme",t);else r.removeAttribute("data-theme");}catch(e){}})();`;

export default function RootLayout({ children }) {
  const brandStyle = brandThemeStyle();

  return (
    <html
      lang="cs"
      className={`${archivo.variable} ${manrope.variable}`}
      style={brandStyle}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <ThemeBoot />
        <OfflineBoot />
        <AuthGuard>
          <InventuraGuard>
            {children}
          </InventuraGuard>
          <BottomNav />
          <ConnectionStatus />
        </AuthGuard>
      </body>
    </html>
  );
}
