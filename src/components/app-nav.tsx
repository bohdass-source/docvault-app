"use client";

import { ChartBarIcon, ChatCircleDotsIcon, GearSixIcon, PlusCircleIcon, VaultIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dictionary, Locale } from "@/i18n";
import { href } from "@/i18n/config";

/** Thumb-reach tab bar for the three places in the app. */
export function AppNav({ locale, t }: { locale: Locale; t: Dictionary["app"]["nav"] }) {
  const pathname = usePathname();

  const items = [
    { path: "/vault", label: t.vault, Icon: VaultIcon },
    { path: "/scan", label: t.scan, Icon: PlusCircleIcon },
    { path: "/stats", label: t.stats, Icon: ChartBarIcon },
    { path: "/assistant", label: t.assistant, Icon: ChatCircleDotsIcon },
    { path: "/settings", label: t.settings, Icon: GearSixIcon },
  ] as const;

  return (
    <nav
      aria-label={t.vault}
      className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-md gap-1 rounded-2xl border border-line bg-surface/90 p-2 backdrop-blur-md"
    >
      {items.map(({ path, label, Icon }) => {
        const target = href(locale, path);
        const active = pathname === target || pathname.startsWith(`${target}/`);
        return (
          <Link
            key={path}
            href={target}
            aria-current={active ? "page" : undefined}
            className={
              "flex flex-1 flex-col items-center gap-1 rounded-lg px-1 py-2 text-xs font-medium " +
              "transition-colors duration-300 ease-settle motion-safe:active:scale-[0.98] " +
              (active ? "bg-surface-hover text-ink" : "text-ink-muted hover:text-ink")
            }
          >
            <Icon size={24} weight={active ? "fill" : "regular"} aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
