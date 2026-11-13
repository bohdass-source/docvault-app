import type { Guide } from "./guides";

export { guidesEn } from "./guides.en";

/**
 * Comparison page. Evernote is named here and on no screen of the app.
 * The claims about it are limited to what is broadly true of the
 * product and carry a note that features change.
 */
export const comparisonEn: Guide = {
  navTitle: "DocVault and Evernote",
  label: "Comparison",
  title: "DocVault as an Evernote alternative for documents that expire",
  description:
    "Evernote stores notes and scans of every kind. DocVault tracks when personal documents expire and reminds you first. A fair look at which one fits.",
  h1: "DocVault and Evernote: which one for documents that expire",
  intro:
    "Evernote is a general notes app, and a capable one for keeping scans, notes and clippings together. DocVault does one narrower job: it tracks when personal documents expire and reminds you before they do. Which one fits depends on what you need.",
  sections: [
    {
      heading: "Side by side",
      table: {
        head: ["", "Evernote", "DocVault"],
        rows: [
          ["Built for", "Notes, clippings and files of any kind", "Personal documents with an expiry date"],
          ["Scanning with the phone", "Yes", "Yes"],
          ["Reads the expiry date from the scan", "No, you note it yourself", "Yes, and you confirm it"],
          ["Recognises the document type", "No", "Yes, 9 kinds"],
          ["Reminders", "One per note, set by hand", "Three per document, set for you"],
          ["Where scans are kept", "In your account in the cloud", "In your account, encrypted, with no public link"],
          ["Search inside documents", "Yes", "No"],
          ["Sharing with others", "Yes", "Not yet"],
        ],
      },
    },
    {
      heading: "When Evernote is the better choice",
      paragraphs: [
        "If you want one place for everything, including meeting notes, recipes, receipts and web clippings, with search across all of it and access from any device, a general notes app is the right tool. You can track an expiry date there too: write it in the note and set a reminder by hand.",
      ],
    },
    {
      heading: "When DocVault is the better choice",
      paragraphs: [
        "If what you want is to stop missing renewal dates for a household's passports, policies and warranties, the manual steps are where a general tool lets you down. DocVault reads the date from the photo, sets three reminders without being asked and sorts everything by what expires next. The photo is read on your own device.",
      ],
    },
    {
      heading: "Using both",
      paragraphs: [
        "The two do not compete for the same job. Many households will be well served by keeping their archive where it already is and adding DocVault only for the documents that can lapse.",
      ],
    },
  ],
  note: "Evernote's features and plans change over time. This comparison reflects our understanding when it was written. Check Evernote's own site for current details. Evernote is a trademark of its owner, and DocVault is not affiliated with it.",
  faq: [
    {
      question: "Can Evernote remind me when a passport expires?",
      answer:
        "You can add a reminder to a note by hand. Evernote does not read the expiry date from the scan or set reminders for you.",
    },
    {
      question: "Can I move my documents from Evernote to DocVault?",
      answer:
        "There is no import. Adding a document to DocVault means taking a photo of it or typing in its name and date, which takes about a minute each.",
    },
  ],
  cta: {
    title: "Add the documents that can lapse",
    body: "Keep your archive where it is. Let DocVault watch the dates. Free for 5 documents.",
  },
};
