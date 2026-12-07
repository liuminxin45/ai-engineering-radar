import Link from "next/link";
import type { ComponentProps } from "react";

export function ArticleLink({
  href,
  children,
  ...props
}: Omit<ComponentProps<"a">, "href"> & { href: string }) {
  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </Link>
  );
}
