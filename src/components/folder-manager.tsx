"use client";

import { deleteFolderAction, createFolderAction } from "@/actions/folders";
import { Button } from "@/components/button";
import { Field, FormMessage } from "@/components/field";
import type { Dictionary, Locale } from "@/i18n";
import { fill } from "@/lib/format";
import { emptyFormState } from "@/lib/form-state";
import { useFormAction } from "@/lib/use-form-action";

/** Create and delete the user's folders. Deleting a folder keeps its documents. */
export function FolderManager({
  locale,
  t,
  folders,
}: {
  locale: Locale;
  t: Dictionary["folders"];
  folders: Array<{ id: string; name: string; count: number }>;
}) {
  const [state, onSubmit, pending, action] = useFormAction(createFolderAction, emptyFormState);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="label">{t.title}</h2>
      <p className="text-sm text-ink-muted">{t.lead}</p>

      {folders.length === 0 ? (
        <p className="text-sm text-ink-faint">{t.empty}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {folders.map((folder) => (
            <li
              key={folder.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-3 py-2"
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-base text-ink">{folder.name}</span>
                <span className="figure text-xs text-ink-faint">
                  {folder.count === 1 ? t.countOne : fill(t.count, { count: folder.count })}
                </span>
              </span>
              <form action={deleteFolderAction}>
                <input type="hidden" name="id" value={folder.id} />
                <Button type="submit" variant="ghost" size="sm" aria-label={`${t.delete}: ${folder.name}`}>
                  {t.delete}
                </Button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <form action={action} onSubmit={onSubmit} className="flex flex-col gap-3" key={state.ok ? folders.length : "form"}>
        <input type="hidden" name="locale" value={locale} />
        {state.message ? (
          <FormMessage tone={state.ok ? "success" : "error"}>{state.message}</FormMessage>
        ) : null}
        <Field name="name" label={t.newName} maxLength={40} autoComplete="off" />
        <Button type="submit" variant="secondary" pending={pending} pendingLabel={t.creating}>
          {t.create}
        </Button>
      </form>
    </div>
  );
}
