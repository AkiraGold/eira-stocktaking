import Link from "next/link";
import { backIconForReturnTo } from "@/utils/inventoryNavigation";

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
  return (
    <Link href={returnTo} style={linkStyle} aria-label={title} title={title}>
      <span className="material-icons-round" style={{ fontSize: 18, lineHeight: 1 }}>
        {backIconForReturnTo(returnTo)}
      </span>
    </Link>
  );
}
