import type { Locale } from "@/i18n/config";

/**
 * Who runs the service. FILL THIS IN BEFORE LAUNCH.
 *
 * German law requires a complete imprint and a named controller in the
 * privacy notice. These fields are deliberately empty rather than
 * invented: while they are, the legal pages say so and stay out of
 * search results.
 */
export const operator = {
  name: "",
  street: "",
  postalCodeAndCity: "",
  country: "",
  email: "",
};

export const operatorComplete = Boolean(
  operator.name && operator.street && operator.postalCodeAndCity && operator.email,
);

export type LegalSection = { heading: string; paragraphs?: string[]; list?: string[] };
export type LegalDocument = { title: string; description: string; intro: string; sections: LegalSection[] };

type LegalContent = {
  privacy: LegalDocument;
  terms: LegalDocument;
  imprint: { title: string; description: string; intro: string; contact: string };
  operatorHeading: string;
  /** Shown while the operator details above are empty. */
  operatorMissing: string;
};

export const legal: Record<Locale, LegalContent> = {
  en: {
    operatorHeading: "Who is responsible",
    operatorMissing:
      "The operator's name and address will be published here before the service opens to the public.",
    privacy: {
      title: "Privacy",
      description: "What DocVault stores about you, what it never receives and who processes it.",
      intro:
        "This page lists what DocVault stores about you, where it is kept and who can reach it.",
      sections: [
        {
          heading: "Your files",
          paragraphs: [
            "Photos, scans and PDF files you attach are stored encrypted in our database. They have no public address: a file is released only to the signed in owner of the document. The text in a photo is read by software running in your browser and is not sent to a third party. Because the encryption key is held by the service, the operator could technically access a file. We do so only when you ask for help or the law requires it.",
          ],
        },
        {
          heading: "What we store",
          list: [
            "Your account: name, email address and a hash of your password. If you sign in with Google, the identifier Google gives us for your account.",
            "Your documents: the name you give each one, its type, who it belongs to, its expiry date, your notes, folders, subscription prices and reminder settings.",
            "A log of the reminders sent to you, so you are not reminded twice.",
            "A small activity log: that a scan was started, a document was added or renewed, or a reminder was sent. It contains no document content.",
            "Your sessions: a sign in token, with the IP address and browser identification of the device that signed in.",
            "If you subscribe: your subscription status and the customer reference from our payment provider. Card details go to the payment provider only.",
          ],
        },
        {
          heading: "Cookies",
          paragraphs: [
            "DocVault sets two kinds of cookie: one that keeps you signed in and one that remembers your language. Both are needed for the service to work. There are no analytics or advertising cookies.",
          ],
        },
        {
          heading: "Who processes data for us",
          list: [
            "Vercel: hosting of the application",
            "Neon: the database, located in Frankfurt, Germany",
            "Resend: delivery of emails such as reminders and password resets",
            "Stripe: payments, only if you subscribe to Premium",
            "Google: sign in, only if you choose to sign in with Google",
            "An AI model provider: only if you use the assistant (Premium). For each question it receives the question and the details of your documents the assistant looks up: names, types, owners, dates, notes and prices. Never the files themselves.",
          ],
        },
        {
          heading: "How long we keep it",
          paragraphs: [
            "Until you delete it. Deleting a document removes it, its file and its reminder log. To delete your whole account, use Delete account in the settings. The account and everything attached to it are removed at once. In the same place you can download all your data as one file.",
          ],
        },
        {
          heading: "Your rights",
          paragraphs: [
            "You can ask for a copy of your data, have it corrected or deleted, and object to its use. You also have the right to complain to a data protection authority.",
          ],
        },
      ],
    },
    terms: {
      title: "Terms",
      description: "The terms for using DocVault, in plain language.",
      intro: "These are the terms for using DocVault. They are short on purpose.",
      sections: [
        {
          heading: "What DocVault is",
          paragraphs: [
            "DocVault keeps a list of your personal documents and their expiry dates and sends you reminders by email before they expire.",
          ],
        },
        {
          heading: "Reminders are an aid, not a guarantee",
          paragraphs: [
            "DocVault reads dates from photos automatically and can read them wrong, which is why you confirm every date before it is saved. Emails can be delayed or filtered. You remain responsible for the validity of your documents and for checking the dates on them.",
          ],
        },
        {
          heading: "Free plan and Premium",
          paragraphs: [
            "The free plan holds up to 5 documents. Premium removes the limit. It is billed monthly in advance and you can cancel at any time in the customer portal. Access continues until the end of the period you paid for.",
          ],
        },
        {
          heading: "Your account",
          paragraphs: [
            "Keep your password to yourself and enter only documents you are entitled to manage, such as your own and those of your household.",
          ],
        },
        {
          heading: "Changes",
          paragraphs: [
            "If these terms change in a way that matters, we tell you by email before the change takes effect.",
          ],
        },
      ],
    },
    imprint: {
      title: "Imprint",
      description: "Who operates DocVault and how to reach them.",
      intro: "Information about the operator of this service.",
      contact: "Contact",
    },
  },

  de: {
    operatorHeading: "Verantwortlich",
    operatorMissing:
      "Name und Anschrift des Betreibers werden hier veröffentlicht, bevor der Dienst öffentlich startet.",
    privacy: {
      title: "Datenschutz",
      description: "Was DocVault über Sie speichert, was es nie erhält und wer die Daten verarbeitet.",
      intro:
        "Diese Seite führt auf, was DocVault über Sie speichert, wo es liegt und wer darauf zugreifen kann.",
      sections: [
        {
          heading: "Ihre Dateien",
          paragraphs: [
            "Fotos, Scans und PDF Dateien, die Sie anhängen, werden verschlüsselt in unserer Datenbank gespeichert. Sie haben keine öffentliche Adresse: Eine Datei wird nur an den angemeldeten Inhaber des Dokuments ausgegeben. Der Text eines Fotos wird von Software in Ihrem Browser gelesen und an keinen Dritten gesendet. Da der Schlüssel beim Dienst liegt, könnte der Betreiber technisch auf eine Datei zugreifen. Das geschieht nur, wenn Sie um Hilfe bitten oder das Gesetz es verlangt.",
          ],
        },
        {
          heading: "Was wir speichern",
          list: [
            "Ihr Konto: Name, E‑Mail Adresse und ein Hash Ihres Passworts. Bei der Anmeldung mit Google die Kennung, die Google uns für Ihr Konto mitteilt.",
            "Ihre Dokumente: den Namen, den Sie vergeben, die Art, den Inhaber, das Ablaufdatum, Ihre Notizen, Ordner, Abopreise und Erinnerungseinstellungen.",
            "Ein Protokoll der versendeten Erinnerungen, damit Sie nicht doppelt erinnert werden.",
            "Ein kleines Aktivitätsprotokoll: dass ein Scan gestartet, ein Dokument angelegt oder verlängert oder eine Erinnerung versendet wurde. Es enthält keine Dokumentinhalte.",
            "Ihre Sitzungen: ein Anmeldetoken mit IP Adresse und Browserkennung des angemeldeten Geräts.",
            "Bei einem Abo: den Status des Abos und die Kundenreferenz unseres Zahlungsdienstleisters. Kartendaten gehen ausschließlich an den Zahlungsdienstleister.",
          ],
        },
        {
          heading: "Cookies",
          paragraphs: [
            "DocVault setzt zwei Arten von Cookies: eines, das Sie angemeldet hält, und eines, das sich Ihre Sprache merkt. Beide sind für den Betrieb nötig. Cookies für Analyse oder Werbung gibt es nicht.",
          ],
        },
        {
          heading: "Wer Daten für uns verarbeitet",
          list: [
            "Vercel: Hosting der Anwendung",
            "Neon: die Datenbank, Standort Frankfurt am Main",
            "Resend: Versand von E‑Mails wie Erinnerungen und Passwort zurücksetzen",
            "Stripe: Zahlungen, nur wenn Sie Premium abonnieren",
            "Google: Anmeldung, nur wenn Sie sich mit Google anmelden",
            "Ein Anbieter von KI Modellen: nur wenn Sie den Assistenten nutzen (Premium). Pro Frage erhält er die Frage und die Angaben zu Ihren Dokumenten, die der Assistent nachschlägt: Namen, Arten, Inhaber, Daten, Notizen und Preise. Nie die Dateien selbst.",
          ],
        },
        {
          heading: "Wie lange wir speichern",
          paragraphs: [
            "Bis Sie löschen. Wenn Sie ein Dokument löschen, wird es samt Datei und Erinnerungsprotokoll entfernt. Um Ihr gesamtes Konto zu löschen, nutzen Sie in den Einstellungen Konto löschen. Das Konto und alles, was dazugehört, wird sofort entfernt. An derselben Stelle können Sie alle Ihre Daten als eine Datei herunterladen.",
          ],
        },
        {
          heading: "Ihre Rechte",
          paragraphs: [
            "Sie können Auskunft über Ihre Daten verlangen, sie berichtigen oder löschen lassen und der Verarbeitung widersprechen. Außerdem haben Sie das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren.",
          ],
        },
      ],
    },
    terms: {
      title: "Nutzungsbedingungen",
      description: "Die Bedingungen für die Nutzung von DocVault in klarer Sprache.",
      intro: "Dies sind die Bedingungen für die Nutzung von DocVault. Sie sind absichtlich kurz.",
      sections: [
        {
          heading: "Was DocVault ist",
          paragraphs: [
            "DocVault führt eine Liste Ihrer persönlichen Dokumente mit ihren Ablaufdaten und erinnert Sie per E‑Mail, bevor sie ablaufen.",
          ],
        },
        {
          heading: "Erinnerungen sind eine Hilfe, keine Garantie",
          paragraphs: [
            "DocVault liest Daten automatisch aus Fotos und kann sich dabei irren. Deshalb bestätigen Sie jedes Datum, bevor es gespeichert wird. E‑Mails können sich verzögern oder im Spamfilter landen. Für die Gültigkeit Ihrer Dokumente und die Kontrolle der Daten darauf bleiben Sie selbst verantwortlich.",
          ],
        },
        {
          heading: "Kostenloser Tarif und Premium",
          paragraphs: [
            "Der kostenlose Tarif fasst bis zu 5 Dokumente. Premium hebt die Grenze auf. Abgerechnet wird monatlich im Voraus, kündigen können Sie jederzeit im Kundenportal. Der Zugang bleibt bis zum Ende des bezahlten Zeitraums bestehen.",
          ],
        },
        {
          heading: "Ihr Konto",
          paragraphs: [
            "Behalten Sie Ihr Passwort für sich und tragen Sie nur Dokumente ein, die Sie verwalten dürfen, etwa Ihre eigenen und die Ihres Haushalts.",
          ],
        },
        {
          heading: "Änderungen",
          paragraphs: [
            "Ändern sich diese Bedingungen in einem wesentlichen Punkt, informieren wir Sie per E‑Mail, bevor die Änderung gilt.",
          ],
        },
      ],
    },
    imprint: {
      title: "Impressum",
      description: "Wer DocVault betreibt und wie Sie ihn erreichen.",
      intro: "Angaben zum Betreiber dieses Dienstes.",
      contact: "Kontakt",
    },
  },
};
