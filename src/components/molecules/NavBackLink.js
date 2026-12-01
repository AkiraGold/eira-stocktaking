import Link from "next/link";
import { backIconForReturnTo, HOME_PATH, sanitizeReturnTo } from "@/utils/inventoryNavigation";

const linkStyle = {
  width: 36,
  height: 36,
  borderRadius: 10,
  background: "var(--surface)",
  border: "1px solid var(--line)",
  color: "var(--fg)",
  display: "grid",
  placeItems: "center",
  textDecoration: "none",
  boxSizing: "border-box",
  flex: "none",
};

export default function NavBackLink({ returnTo, title = "Zpět" }) {
  const href = sanitizeReturnTo(returnTo, HOME_PATH);
  return (
    <Link href={href} style={linkStyle} aria-label={title} title={title}>
      <span className="material-icons-round" style={{ fontSize: 18, lineHeight: 1 }}>
        {backIconForReturnTo(href)}
      </span>
    </Link>
  );
}
