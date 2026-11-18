import type { Metadata } from "next";
import { Suspense } from "react";
import { ChangePasswordForm, DeleteAccountForm, ExportData } from "@/components/account-forms";
import { FormMessage } from "@/components/field";
import { FolderManager } from "@/components/folder-manager";
import { LegalLinks } from "@/components/legal-links";
import { SettingsForm } from "@/components/settings-form";
import { CardSkeleton } from "@/components/skeleton";
import { getDictionary, resolveLocale, type Dictionary, type Locale } from "@/i18n";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { getAccount, listFolders } from "@/lib/data";
import { requireUser } from "@/lib/session";

type Props = PageProps<"/[lang]/settings">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(resolveLocale(lang)).settings.title };
}

async function SettingsContent({
  locale,
  dict,
  searchParams,
}: {
  locale: Locale;
  dict: Dictionary;
  searchParams: Props["searchParams"];
}) {
  const user = await requireUser(locale);
  const { notice } = await searchParams;
  const [account, folders] = await Promise.all([getAccount(user.id), listFolders(user.id)]);

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <SettingsForm
          locale={locale}
          t={dict.settings}
          offsets={account.reminderOffsets}
          emailLocale={hasLocale(account.locale) ? account.locale : defaultLocale}
        />
      </section>
      <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <FolderManager
          locale={locale}
          t={dict.folders}
          folders={folders.map((folder) => ({ id: folder.id, name: folder.name, count: folder._count.documents }))}
        />
      </section>
      <section className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-6">
        <h2 className="label">{dict.settings.accountTitle}</h2>
        <p className="text-base text-ink">{account.name}</p>
        <p className="figure text-sm text-ink-muted">{account.email}</p>
      </section>
      <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <h2 className="label">{dict.account.securityTitle}</h2>
        {notice === "password-changed" ? <FormMessage tone="success">{dict.account.passwordChanged}</FormMessage> : null}
        <ChangePasswordForm locale={locale} t={dict.account} />
      </section>
      <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <h2 className="label">{dict.account.dataTitle}</h2>
        <p className="text-sm text-ink-muted">{dict.account.dataLead}</p>
        <ExportData t={dict.account} />
      </section>
      <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        <h2 className="label">{dict.account.deleteTitle}</h2>
        <p className="text-sm text-ink-muted">{dict.account.deleteLead}</p>
        <DeleteAccountForm locale={locale} t={dict.account} />
      </section>
      <LegalLinks locale={locale} />
    </div>
  );
}

export default async function SettingsPage({ params, searchParams }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-medium">{dict.settings.title}</h1>
      <Suspense fallback={<CardSkeleton label={dict.common.loading} />}>
        <SettingsContent locale={locale} dict={dict} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
