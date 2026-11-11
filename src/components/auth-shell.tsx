import type { ReactNode } from "react";
import { googleSignInAction } from "@/actions/auth";
import { Button } from "@/components/button";
import type { Locale } from "@/i18n";

/** Title, lead and card shared by the four auth screens. */
export function AuthShell({
  title,
  lead,
  children,
  footer,
}: {
  title: string;
  lead: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-medium">{title}</h1>
        <p className="text-base text-ink-muted">{lead}</p>
      </div>
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        {children}
      </div>
      {footer ? <div className="text-sm text-ink-muted">{footer}</div> : null}
    </div>
  );
}

/** Rendered only when the Google capability flag is on. */
export function GoogleButton({
  locale,
  label,
  divider,
}: {
  locale: Locale;
  label: string;
  divider: string;
}) {
  return (
    <>
      <form action={googleSignInAction}>
        <input type="hidden" name="locale" value={locale} />
        <Button type="submit" variant="secondary" className="w-full">
          {label}
        </Button>
      </form>
      <p className="label text-center" aria-hidden="true">
        {divider}
      </p>
    </>
  );
}
