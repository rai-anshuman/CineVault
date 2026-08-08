import type Link from "next/link";
import { ButtonLink } from "@/components/ui/button-link";

type EmptyStateProps = {
  icon: string;
  /** Headline copy — the exact strings come from PRD §23. */
  title: string;
  description?: string;
  action?: { href: React.ComponentProps<typeof Link>["href"]; label: string };
};

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="border-border bg-card/40 flex flex-col items-center rounded-2xl border border-dashed px-6 py-16 text-center">
      <span aria-hidden className="mb-4 text-5xl">
        {icon}
      </span>
      <h3 className="font-display text-2xl leading-[1.1] tracking-[0.01em]">{title}</h3>
      {description && <p className="text-muted-foreground mt-2 max-w-sm text-sm">{description}</p>}
      {action && (
        <ButtonLink href={action.href} className="mt-6">
          {action.label}
        </ButtonLink>
      )}
    </div>
  );
}
