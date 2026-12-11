import { Binary, Box, Braces, Database, ListTree, Lock, Network, Table, Upload, type LucideIcon } from "lucide-react";
import { BRAND_ICONS } from "@/lib/data/brand-icons";

/** Line icons for concepts that have no brand logo. */
const GENERIC: Record<string, LucideIcon> = {
  SQL: Table,
  DBMS: Database,
  "REST APIs": Braces,
  Multer: Upload,
  NextAuth: Lock,
  "Computer Networks": Network,
  "Data Structures & Algorithms": ListTree,
  OOP: Box,
};

/** Recognisable technology logo (simple-icons) or a line icon for concepts. Decorative: the name is always shown beside it. */
export function TechIcon({ name }: { name: string }) {
  const brand = BRAND_ICONS[name];
  if (brand) {
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill={brand.fill ?? "currentColor"}
        style={brand.fill ? undefined : { color: "var(--ink)" }}
      >
        <path d={brand.d} />
      </svg>
    );
  }
  const Generic = GENERIC[name] ?? Binary;
  return <Generic size={20} strokeWidth={1.7} aria-hidden />;
}
