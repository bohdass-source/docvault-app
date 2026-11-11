import Link from "next/link";

export function Wordmark({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="font-display text-xl font-medium text-ink transition-opacity duration-300 ease-settle hover:opacity-80"
    >
      DocVault
    </Link>
  );
}
