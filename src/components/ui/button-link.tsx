import Link from "next/link";
import { Button } from "@/components/ui/button";

type ButtonLinkProps = Omit<React.ComponentProps<typeof Button>, "render" | "nativeButton"> & {
  href: React.ComponentProps<typeof Link>["href"];
};

/**
 * A link that looks like a button.
 *
 * Base UI's Button assumes it renders a real <button>; handing it an <a> without
 * `nativeButton={false}` strips native button semantics and logs a warning. This
 * wrapper sets that once instead of at every call site.
 */
export function ButtonLink({ href, children, ...props }: ButtonLinkProps) {
  return (
    <Button nativeButton={false} render={<Link href={href} />} {...props}>
      {children}
    </Button>
  );
}
