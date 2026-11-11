/**
 * English is the source dictionary. Its shape is the type every other
 * locale must satisfy, so a missing German string is a compile error.
 */
export const en = {
  meta: {
    name: "DocVault",
    title: "DocVault: expiry reminders for your family's documents",
    description:
      "Scan a passport, insurance policy or warranty. DocVault reads the expiry date and reminds you 90, 30 and 7 days before it runs out.",
  },
  common: {
    skipToContent: "Skip to content",
    signIn: "Sign in",
    signUp: "Create account",
    signOut: "Sign out",
    language: "Language",
    back: "Back",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    loading: "Loading",
  },
  home: {
    eyebrow: "Document expiry tracker",
    headline: ["Never miss an expiry date", "on a family document again"],
    subheadline:
      "Point your phone at a passport, policy or warranty. DocVault reads the expiry date and reminds you 90, 30 and 7 days before it runs out.",
    cta: "Scan your first document",
    proof: "Free for 5 documents. No card needed. Scans stay on your device.",
  },
  notFound: {
    title: "This page is not in the vault",
    body: "The link may be old, or the page may have moved.",
    cta: "Back to the start",
  },
};

export type Dictionary = typeof en;
