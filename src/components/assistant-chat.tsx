"use client";

import { PaperPlaneRightIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { askAssistantAction, type ChatTurn } from "@/actions/assistant";
import { Button } from "@/components/button";
import { inputClass } from "@/components/field";
import type { Dictionary, Locale } from "@/i18n";

/**
 * The assistant conversation. It lives only in this page's memory: leaving
 * the page clears it, and nothing of it is stored on the server.
 */
export function AssistantChat({ locale, t }: { locale: Locale; t: Dictionary["assistant"] }) {
  const router = useRouter();
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [turns.length, pending]);

  function send(text: string) {
    const content = text.trim();
    if (!content || pending) return;
    const next: ChatTurn[] = [...turns, { role: "user", content }];
    setTurns(next);
    setDraft("");
    setError(null);

    startTransition(async () => {
      const result = await askAssistantAction(locale, next);
      if (result.ok) {
        setTurns((current) => [...current, { role: "assistant", content: result.reply }]);
        // Something was added or changed: the vault and overview pick it up.
        if (result.changed) router.refresh();
      } else {
        setError(result.error);
      }
    });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send(draft);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends, Shift and Enter makes a new line.
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send(draft);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {turns.length === 0 ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6">
          <p className="text-base text-ink-muted">{t.intro}</p>
          <p className="label">{t.examplesTitle}</p>
          <div className="flex flex-col gap-2">
            {t.examples.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => send(example)}
                className="rounded-lg border border-line bg-surface-raised px-3 py-2 text-left text-sm text-ink transition-colors duration-300 ease-settle hover:bg-surface-hover"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <ol className="flex flex-col gap-3" aria-live="polite">
        {turns.map((turn, index) => (
          <li
            key={index}
            className={
              turn.role === "user"
                ? "self-end max-w-[85%] rounded-2xl bg-accent px-4 py-3 text-base text-on-accent"
                : "self-start max-w-[85%] whitespace-pre-wrap rounded-2xl border border-line bg-surface px-4 py-3 text-base text-ink"
            }
          >
            <span className="sr-only">{turn.role === "user" ? t.you : t.assistantName}: </span>
            {turn.content}
          </li>
        ))}
        {pending ? (
          <li className="self-start rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-ink-muted">
            <span className="motion-safe:animate-pulse">{t.thinking}</span>
          </li>
        ) : null}
      </ol>

      {error ? (
        <p role="alert" className="rounded-lg border border-line bg-surface-raised px-3 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div ref={endRef} />

      <form onSubmit={onSubmit} className="flex items-end gap-2">
        <label htmlFor="assistant-input" className="sr-only">
          {t.placeholder}
        </label>
        <textarea
          id="assistant-input"
          rows={2}
          maxLength={4000}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t.placeholder}
          className={`${inputClass} resize-none`}
        />
        <Button type="submit" disabled={!draft.trim()} pending={pending} aria-label={t.send} className="h-12 shrink-0">
          <PaperPlaneRightIcon size={20} weight="bold" aria-hidden="true" />
        </Button>
      </form>
      <p className="text-xs text-ink-faint">{t.privacy}</p>
    </div>
  );
}
