import "./globals.css";
import AuthGuard from "@/components/AuthGuard";
import InventuraGuard from "@/components/InventuraGuard";
import BottomNav from "@/components/organisms/BottomNav";
import OfflineBoot from "@/offline/OfflineBoot";
import ConnectionStatus from "@/components/organisms/ConnectionStatus";
import ThemeBoot from "@/components/ThemeBoot";
import { brandThemeStyle } from "@/utils/brandTheme";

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
    <html lang="cs" style={brandStyle} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons+Round" rel="stylesheet" />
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
