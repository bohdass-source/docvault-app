import type { Locale } from "@/i18n/config";

/**
 * Landing page copy. Everything here is a statement about what the
 * product does today. No testimonials, no user counts, no revenue
 * figures: there are none yet, and invented ones are not an option.
 */

export type LandingContent = {
  problem: { label: string; title: string; body: string[] };
  benefits: { label: string; title: string; items: Array<{ title: string; body: string }> };
  steps: { label: string; title: string; items: Array<{ title: string; body: string }> };
  /** Two lines, revealed word by word on scroll. */
  tagline: string[];
  facts: { label: string; items: Array<{ figure: string; caption: string }> };
  faq: { label: string; title: string; items: Array<{ question: string; answer: string }> };
  final: { title: string; body: string };
  /** Sample rows for the hero illustration of the vault. */
  preview: {
    caption: string;
    count: string;
    countLabel: string;
    rows: Array<{ title: string; detail: string; badge: string; tone: "danger" | "warn" | "muted" }>;
  };
  footer: {
    product: string;
    guides: string;
    legal: string;
    premium: string;
    comparison: string;
    privacy: string;
    terms: string;
    imprint: string;
    note: string;
  };
};

export const landing: Record<Locale, LandingContent> = {
  en: {
    problem: {
      label: "The problem",
      title: "Documents expire quietly",
      body: [
        "A passport does not warn you. You find out at the check in desk, or when a visa form asks for six months of validity you no longer have.",
        "The same goes for the car insurance that lapsed last month and the washing machine that broke three weeks after its warranty ended. A folder stores the paper. It does not watch the date.",
      ],
    },
    benefits: {
      label: "What you get",
      title: "A vault that watches the dates for you",
      items: [
        {
          title: "The date is found for you",
          body: "Take a photo and DocVault reads the type and the expiry date. On passports and ID cards it checks the date against the control digit printed on the document.",
        },
        {
          title: "Three reminders, not one",
          body: "You get an email 90, 30 and 7 days before a document runs out. Renewing a passport can take weeks, so the first reminder comes early. You can change the schedule.",
        },
        {
          title: "The whole household in one list",
          body: "Add documents for your partner, children and parents and note who each one belongs to. The list is sorted by what expires next.",
        },
        {
          title: "Open it on any of your devices",
          body: "The photo is read on your phone, then stored encrypted in your account. Open it later on your phone or your computer, download it or replace it.",
        },
        {
          title: "Renewed means reset",
          body: "Enter the new expiry date after a renewal and the three reminders start again for the new period.",
        },
      ],
    },
    steps: {
      label: "How it works",
      title: "From paper to reminder in three steps",
      items: [
        { title: "Scan", body: "Point your phone at the document and take a photo. Or type the details in by hand." },
        { title: "Check", body: "DocVault shows the type and the date it found. Confirm them or correct them." },
        { title: "Relax", body: "The document joins your vault and the reminders are set. You hear from us when it matters." },
      ],
    },
    tagline: ["A folder keeps your documents.", "A vault keeps watch over their dates."],
    facts: {
      label: "In numbers",
      items: [
        { figure: "90 · 30 · 7", caption: "days before expiry you get an email" },
        { figure: "5", caption: "documents on the free plan" },
        { figure: "0", caption: "files with a public link" },
        { figure: "9", caption: "kinds of documents and subscriptions" },
      ],
    },
    faq: {
      label: "Questions",
      title: "Good to know before you start",
      items: [
        {
          question: "Is DocVault free?",
          answer:
            "Yes, for up to 5 documents, including scanning and email reminders. Premium removes the limit. You do not need a card to start.",
        },
        {
          question: "Where are my files stored?",
          answer:
            "In your account, encrypted, on servers in Germany. There are no public links: a file opens only after you sign in. The photo is read on your device, and the text in it is not sent to any third party.",
        },
        {
          question: "What if the date is read wrong?",
          answer:
            "You always see the result before anything is saved and can correct it. DocVault also tells you how sure it is: verified against a control digit, found next to a label, or only a guess.",
        },
        {
          question: "Which documents can I track?",
          answer:
            "Passports, ID cards, driving licences, visas and residence permits, insurance policies, warranties, vehicle papers and subscriptions. Anything else with an end date fits under Other.",
        },
        {
          question: "How do the reminders reach me?",
          answer:
            "By email, 90, 30 and 7 days before the expiry date. In the settings you can pick other lead times, from 180 days down to 1 day.",
        },
        {
          question: "Can I track documents for my family?",
          answer:
            "Yes. Add each document and note who it belongs to. Shared access for several family members with invitations is planned and not available yet.",
        },
        {
          question: "Does it work on iPhone and Android?",
          answer:
            "Yes. DocVault runs in the browser on both, and on a computer. Add it to your Home Screen and it opens like an app. There is nothing to install from a store.",
        },
        {
          question: "What happens when I change phones?",
          answer:
            "Nothing changes. Sign in on the new phone and your documents, files and reminders are there.",
        },
        {
          question: "Can I cancel Premium?",
          answer: "Any time, yourself, in the customer portal. Your documents stay in your account.",
        },
      ],
    },
    final: {
      title: "Put the first date on watch",
      body: "It takes about a minute. Free for 5 documents, no card needed.",
    },
    preview: {
      caption: "Example of a vault",
      count: "3",
      countLabel: "documents on watch",
      rows: [
        { title: "Car insurance", detail: "Reminder sent", badge: "in 5 days", tone: "danger" },
        { title: "Passport", detail: "Anna · reminder sent", badge: "in 27 days", tone: "warn" },
        { title: "Washing machine warranty", detail: "All good for now", badge: "in 11 months", tone: "muted" },
      ],
    },
    footer: {
      product: "Product",
      guides: "Guides",
      legal: "Legal",
      premium: "Premium",
      comparison: "DocVault and Evernote",
      privacy: "Privacy",
      terms: "Terms",
      imprint: "Imprint",
      note: "DocVault uses only the cookies it needs to keep you signed in and remember your language.",
    },
  },

  de: {
    problem: {
      label: "Das Problem",
      title: "Dokumente laufen leise ab",
      body: [
        "Ein Reisepass warnt nicht. Sie merken es am Check in Schalter, oder wenn ein Visumantrag sechs Monate Gültigkeit verlangt, die Sie nicht mehr haben.",
        "Genauso die Kfz Versicherung, die letzten Monat ausgelaufen ist, und die Waschmaschine, die drei Wochen nach Ende der Garantie kaputtgeht. Ein Ordner bewahrt das Papier auf. Auf das Datum achtet er nicht.",
      ],
    },
    benefits: {
      label: "Was Sie bekommen",
      title: "Ein Tresor, der für Sie auf die Daten achtet",
      items: [
        {
          title: "Das Datum wird für Sie gefunden",
          body: "Ein Foto genügt, DocVault liest Art und Ablaufdatum. Bei Reisepass und Personalausweis wird das Datum mit der aufgedruckten Prüfziffer abgeglichen.",
        },
        {
          title: "Drei Erinnerungen statt einer",
          body: "Sie erhalten 90, 30 und 7 Tage vor Ablauf eine E‑Mail. Ein neuer Reisepass kann Wochen dauern, deshalb kommt die erste Erinnerung früh. Den Plan können Sie ändern.",
        },
        {
          title: "Der ganze Haushalt in einer Liste",
          body: "Legen Sie Dokumente für Partner, Kinder und Eltern an und vermerken Sie, wem sie gehören. Die Liste zeigt zuerst, was als Nächstes abläuft.",
        },
        {
          title: "Auf jedem Ihrer Geräte öffnen",
          body: "Das Foto wird auf Ihrem Handy gelesen und dann verschlüsselt in Ihrem Konto gespeichert. Öffnen Sie es später am Handy oder am Computer, laden Sie es herunter oder ersetzen Sie es.",
        },
        {
          title: "Verlängert heißt neu gestartet",
          body: "Tragen Sie nach einer Verlängerung das neue Ablaufdatum ein, und die drei Erinnerungen beginnen für den neuen Zeitraum von vorn.",
        },
      ],
    },
    steps: {
      label: "So funktioniert es",
      title: "Vom Papier zur Erinnerung in drei Schritten",
      items: [
        { title: "Scannen", body: "Halten Sie das Handy auf das Dokument und machen Sie ein Foto. Oder tragen Sie die Angaben von Hand ein." },
        { title: "Prüfen", body: "DocVault zeigt Art und Datum, die es gefunden hat. Bestätigen oder korrigieren Sie beides." },
        { title: "Entspannen", body: "Das Dokument liegt im Tresor, die Erinnerungen sind gesetzt. Sie hören von uns, wenn es darauf ankommt." },
      ],
    },
    tagline: ["Ein Ordner bewahrt Ihre Dokumente auf.", "Ein Tresor wacht über ihre Daten."],
    facts: {
      label: "In Zahlen",
      items: [
        { figure: "90 · 30 · 7", caption: "Tage vor Ablauf erhalten Sie eine E‑Mail" },
        { figure: "5", caption: "Dokumente im kostenlosen Tarif" },
        { figure: "0", caption: "Dateien mit öffentlichem Link" },
        { figure: "9", caption: "Arten von Dokumenten und Abos" },
      ],
    },
    faq: {
      label: "Fragen",
      title: "Gut zu wissen, bevor Sie anfangen",
      items: [
        {
          question: "Ist DocVault kostenlos?",
          answer:
            "Ja, für bis zu 5 Dokumente, einschließlich Scannen und Erinnerungen per E‑Mail. Premium hebt die Grenze auf. Zum Start brauchen Sie keine Karte.",
        },
        {
          question: "Wo werden meine Dateien gespeichert?",
          answer:
            "In Ihrem Konto, verschlüsselt, auf Servern in Deutschland. Öffentliche Links gibt es nicht: Eine Datei öffnet sich erst nach Ihrer Anmeldung. Das Foto wird auf Ihrem Gerät gelesen, sein Text geht an keinen Dritten.",
        },
        {
          question: "Was, wenn das Datum falsch gelesen wird?",
          answer:
            "Sie sehen das Ergebnis immer, bevor etwas gespeichert wird, und können es korrigieren. DocVault sagt außerdem, wie sicher es ist: per Prüfziffer bestätigt, neben einer Beschriftung gefunden oder nur geschätzt.",
        },
        {
          question: "Welche Dokumente kann ich verwalten?",
          answer:
            "Reisepässe, Personalausweise, Führerscheine, Visa und Aufenthaltstitel, Versicherungen, Garantien, Fahrzeugpapiere und Abos. Alles andere mit einem Enddatum passt unter Sonstiges.",
        },
        {
          question: "Wie erreichen mich die Erinnerungen?",
          answer:
            "Per E‑Mail, 90, 30 und 7 Tage vor dem Ablaufdatum. In den Einstellungen wählen Sie andere Vorlaufzeiten, von 180 Tagen bis zu 1 Tag.",
        },
        {
          question: "Kann ich Dokumente für meine Familie verwalten?",
          answer:
            "Ja. Legen Sie jedes Dokument an und vermerken Sie, wem es gehört. Ein gemeinsamer Zugang für mehrere Familienmitglieder mit Einladungen ist geplant und noch nicht verfügbar.",
        },
        {
          question: "Funktioniert es auf iPhone und Android?",
          answer:
            "Ja. DocVault läuft auf beiden im Browser und auch am Computer. Legen Sie es auf den Home Bildschirm, dann öffnet es sich wie eine App. Aus einem Store müssen Sie nichts installieren.",
        },
        {
          question: "Was passiert, wenn ich das Handy wechsle?",
          answer:
            "Nichts ändert sich. Melden Sie sich auf dem neuen Handy an, und Dokumente, Dateien und Erinnerungen sind da.",
        },
        {
          question: "Kann ich Premium kündigen?",
          answer: "Jederzeit und selbst im Kundenportal. Ihre Dokumente bleiben in Ihrem Konto.",
        },
      ],
    },
    final: {
      title: "Setzen Sie das erste Datum auf die Liste",
      body: "Das dauert etwa eine Minute. Kostenlos für 5 Dokumente, keine Karte nötig.",
    },
    preview: {
      caption: "Beispiel für einen Tresor",
      count: "3",
      countLabel: "Dokumente im Blick",
      rows: [
        { title: "Kfz Versicherung", detail: "Erinnerung gesendet", badge: "in 5 Tagen", tone: "danger" },
        { title: "Reisepass", detail: "Anna · erinnert", badge: "in 27 Tagen", tone: "warn" },
        { title: "Garantie Waschmaschine", detail: "Alles in Ordnung", badge: "in 11 Monaten", tone: "muted" },
      ],
    },
    footer: {
      product: "Produkt",
      guides: "Ratgeber",
      legal: "Rechtliches",
      premium: "Premium",
      comparison: "DocVault und Evernote",
      privacy: "Datenschutz",
      terms: "Nutzungsbedingungen",
      imprint: "Impressum",
      note: "DocVault verwendet nur die Cookies, die für Ihre Anmeldung und Ihre Sprachwahl nötig sind.",
    },
  },
};
