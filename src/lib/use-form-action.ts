"use client";

import { useActionState, useTransition, type FormEvent } from "react";

/**
 * `useActionState` for forms that must keep what the user entered.
 *
 * A form wired through the `action` prop is reset by React once the
 * action finishes: every field snaps back to its initial value, which
 * visually undoes a choice the user just saved. Submitting through
 * `onSubmit` and dispatching inside a transition runs the same Server
 * Action with the same pending state, without the reset.
 */
export function useFormAction<State>(
  action: (state: Awaited<State>, formData: FormData) => State | Promise<State>,
  initialState: Awaited<State>,
) {
  const [state, dispatch, pending] = useActionState(action, initialState);
  const [, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => dispatch(formData));
  }

  // `dispatch` doubles as the form's `action`. Before the page has
  // hydrated, the browser submits straight to the Server Action, so a
  // form sent on a slow connection is never lost. After hydration,
  // onSubmit runs first and its preventDefault keeps that path unused.
  return [state, onSubmit, pending, dispatch] as const;
}
