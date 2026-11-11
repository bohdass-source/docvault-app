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
  auth: {
    signInTitle: "Welcome back",
    signInLead: "Sign in to see what expires next.",
    signUpTitle: "Create your vault",
    signUpLead: "Free for 5 documents. No card needed.",
    forgotTitle: "Reset your password",
    forgotLead: "Enter your email and we will send you a reset link.",
    resetTitle: "Choose a new password",
    resetLead: "You will be signed out on your other devices.",
    name: "Name",
    email: "Email",
    password: "Password",
    newPassword: "New password",
    passwordHint: "At least 8 characters.",
    submitSignIn: "Sign in",
    submitSignUp: "Create account",
    submitForgot: "Send reset link",
    submitReset: "Save new password",
    pending: "One moment",
    google: "Continue with Google",
    or: "or",
    forgotLink: "Forgot password?",
    noAccount: "New here?",
    haveAccount: "Already have an account?",
    backToSignIn: "Back to sign in",
    resetSent:
      "If an account exists for that email, a reset link is on its way. The link works for one hour.",
    resetDone: "Password updated. Sign in with your new password.",
    resetInvalid: "This reset link is invalid or has expired. Request a new one.",
    requestNewLink: "Request a new link",
    errors: {
      nameRequired: "Enter your name.",
      emailInvalid: "Enter a valid email address.",
      passwordLength: "Use between 8 and 128 characters.",
      emailTaken: "An account with this email already exists. Sign in instead.",
      invalidCredentials: "Email or password is incorrect.",
      generic: "That did not work. Try again in a moment.",
    },
    emailReset: {
      subject: "Reset your DocVault password",
      body: "Someone asked to reset the password for your DocVault account.\n\nOpen this link to choose a new password. It works for one hour:\n{url}\n\nIf this was not you, ignore this email. Your password stays the same.",
    },
  },
  app: {
    nav: {
      vault: "Vault",
      scan: "Scan",
      settings: "Settings",
    },
    signedInAs: "Signed in as",
  },
  notFound: {
    title: "This page is not in the vault",
    body: "The link may be old, or the page may have moved.",
    cta: "Back to the start",
  },
};

export type Dictionary = typeof en;
