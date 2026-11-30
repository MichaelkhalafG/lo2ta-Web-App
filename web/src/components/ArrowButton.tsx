import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";
import { Arrow } from "./Arrow";

type Props = {
  href: ComponentProps<typeof Link>["href"];
  children: string;
  /** gold: the one primary action of a screen. paper: the primary action inside the light seller band. */
  tone?: "gold" | "paper";
};

/**
 * The primary action (shared components board, REV 5): the gold button, 10px corners, 52px on phones and 56px from
 * md, the arrow inside the label; on the paper band the ink button. Hover fades to 82% (lk-btn).
 */
export function ArrowButton({ href, children, tone = "gold" }: Props) {
  return (
    <Link href={href} className={`lk-btn ${tone === "gold" ? "lk-btn-gold" : "lk-btn-ink"} gap-[1.125rem]`}>
      {children}
      <Arrow />
    </Link>
  );
}
