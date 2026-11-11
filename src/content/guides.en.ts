import type { Guide } from "./guides";
import type { GuideSlug } from "@/lib/site";

export const guidesEn: Record<GuideSlug, Guide> = {
  "personal-document-management": {
    navTitle: "Personal document management guide",
    label: "Guide",
    title: "Personal document management: a practical guide",
    description:
      "What to keep, what expires and how to make sure no deadline at home is missed. A plain guide to managing personal documents.",
    h1: "Personal document management, set up once and kept simple",
    intro:
      "Personal document management means knowing which papers your household holds, where they are and when each one stops being valid. Most people manage the first two. The third is the one that costs money.",
    sections: [
      {
        heading: "Start with the documents that expire",
        paragraphs: [
          "Sort your papers into two piles: those with an end date and those without. A birth certificate does not expire. A passport, a driving licence, a residence permit, an insurance policy and a warranty all do. The second pile is the smaller one, and it is the one that needs a system.",
        ],
        list: [
          "Identity: passport, ID card, visa, residence permit",
          "Driving and vehicle: driving licence, registration, roadworthiness inspection, vehicle insurance",
          "Insurance: liability, household contents, travel, supplementary health cover",
          "Purchases: warranties and guarantee periods on appliances and electronics",
          "Everything else with a date: memberships, professional licences, bank cards",
        ],
      },
      {
        heading: "Know the typical validity periods",
        paragraphs: [
          "Validity depends on the country and often on your age when the document was issued, so the date printed on the document is the one that counts. As a rough orientation:",
        ],
        list: [
          "Adult passports are often valid for 10 years. Children's passports run shorter, commonly 5 or 6 years.",
          "Many countries ask for a passport that stays valid for 3 to 6 months beyond your trip, so the practical deadline comes earlier than the printed one.",
          "Photocard driving licences in the EU and the UK are typically renewed every 10 to 15 years.",
          "Insurance policies usually run for one year and many renew automatically, which makes the cancellation deadline the date to watch.",
          "In the EU, the legal guarantee on consumer goods lasts at least 2 years from delivery. Manufacturer warranties vary.",
        ],
      },
      {
        heading: "Give every date three warnings",
        paragraphs: [
          "One reminder on the day itself is too late for anything that takes time to renew. A pattern that works is three: about 90 days before, when there is still time to book an appointment; 30 days before, as the push to act; and 7 days before, as the last call.",
          "For documents with long processing times, such as passports before the summer, add an earlier warning at 180 days.",
        ],
      },
      {
        heading: "Decide who keeps track",
        paragraphs: [
          "In a household the documents belong to several people, but usually one person keeps track of them. Write down who each document belongs to, and make sure the reminders reach the person who will act on them, which is not always the holder. A child's passport is the obvious example.",
        ],
      },
      {
        heading: "Keep the system small",
        paragraphs: [
          "A list with four columns is enough: what it is, whose it is, when it expires and whether you have been reminded. You can keep that list on paper, in a spreadsheet or in a tool built for it. What matters is that the reminder reaches you without you having to remember to look.",
        ],
      },
    ],
    faq: [
      {
        question: "What is personal document management?",
        answer:
          "It is keeping track of the documents a person or household holds: what they are, where they are and when they expire. In practice the expiry dates are the part that needs active attention.",
      },
      {
        question: "How long should I keep documents?",
        answer:
          "That depends on the document and the country. Identity documents matter for as long as they are valid. Tax and financial records have retention periods set by law, which your tax authority publishes. This guide covers expiry dates, not retention rules.",
      },
      {
        question: "Do I need software for this?",
        answer:
          "No. A paper list works if you check it. Software earns its place when it reminds you by itself, so nothing depends on you remembering to look.",
      },
    ],
    cta: {
      title: "Let the reminders run themselves",
      body: "DocVault reads the expiry date from a photo and emails you 90, 30 and 7 days before. Free for 5 documents.",
    },
  },

  "personal-document-management-software": {
    navTitle: "Personal document management software",
    label: "Software",
    title: "Personal document management software that tracks expiry dates",
    description:
      "Most document software stores files. DocVault tracks when personal documents expire and reminds you in time. See what to look for and how the options compare.",
    h1: "Personal document management software for the dates that matter",
    intro:
      "Most personal document management software is built to store and search files. That solves finding a document. It does not solve the more expensive problem, which is noticing that one is about to expire.",
    sections: [
      {
        heading: "What to look for",
        list: [
          "Expiry dates stored as data, not buried as text inside a file",
          "Reminders that arrive without you opening the app",
          "Reading the date from a photo, so setup takes a minute per document",
          "Room for the whole household, with a note of who each document belongs to",
          "A clear answer to where your scans are stored",
          "A price that makes sense for a household",
        ],
      },
      {
        heading: "Five common approaches compared",
        table: {
          head: ["Approach", "Finds a document", "Knows the expiry date", "Reminds you"],
          rows: [
            ["Paper folder", "If it was filed", "No", "No"],
            ["Cloud drive", "Yes, by file name", "No", "No"],
            ["Notes app", "Yes, by search", "Only if you type it in", "Only if you set it by hand"],
            ["Spreadsheet", "Yes", "Yes, typed in", "No, you have to look"],
            ["DocVault", "Yes, in a list sorted by date", "Yes, read from a photo", "Yes, three emails by default"],
          ],
        },
      },
      {
        heading: "How DocVault approaches it",
        paragraphs: [
          "You take a photo of the document. DocVault reads it on your device and works out the type and the expiry date. On passports and ID cards it reads the machine readable zone and checks the date against its control digit, so a misread is caught rather than saved.",
          "You confirm the result, and three reminders are set: 90, 30 and 7 days before expiry. They arrive by email, so they reach you even if you never open the app again. The scan stays on your phone, encrypted. Your account holds only the name, the type, the owner and the date.",
        ],
      },
      {
        heading: "What DocVault does not do",
        paragraphs: [
          "DocVault is not a full archive. It does not store PDFs in the cloud, share folders or search inside documents. It tracks documents that expire and keeps the scan on your device. If you need a general file archive, keep using one, and let DocVault watch the dates.",
        ],
      },
    ],
    faq: [
      {
        question: "Is there free personal document management software?",
        answer:
          "DocVault is free for up to 5 documents, including scanning and email reminders. Premium removes the limit.",
      },
      {
        question: "Is it safe to scan a passport with it?",
        answer:
          "The photo is processed on your device and stored only there, encrypted. It is not uploaded. Your account stores the document's name, type, owner and expiry date.",
      },
      {
        question: "Does it work without a connection?",
        answer:
          "Reading the photo happens on your device. Saving the document to your account and sending reminders needs a connection.",
      },
    ],
    cta: {
      title: "Try it with one document",
      body: "Scan the document you worry about most. It takes about a minute and the first 5 are free.",
    },
  },

  "personal-document-management-system": {
    navTitle: "Personal document management system",
    label: "System",
    title: "A personal document management system in 5 steps",
    description:
      "A personal document management system is a routine that still works in a year. Five steps to set one up for your household, on paper or with an app.",
    h1: "Build a personal document management system that runs itself",
    intro:
      "A system is more than a place to put things. It is a routine that still works a year from now, when you have stopped thinking about it. For personal documents that routine has five parts.",
    sections: [
      {
        heading: "1. Collect what expires",
        paragraphs: [
          "Go through the household once and pull out every document with an end date: passports, ID cards, licences, permits, insurance policies, warranties, vehicle papers. Leave the rest in the folder. The system only needs the ones that can lapse.",
        ],
      },
      {
        heading: "2. Record four facts for each",
        paragraphs: [
          "What it is, whose it is, what type it is and when it expires. Nothing else is required. Extra fields make the system heavier to keep up, and a system that is not kept up stops working.",
        ],
      },
      {
        heading: "3. Set the lead times",
        paragraphs: [
          "Decide how long before expiry you want to hear about it. Three warnings at 90, 30 and 7 days suit most documents. Use a longer lead, such as 180 days, for anything that needs an appointment or has seasonal queues.",
        ],
      },
      {
        heading: "4. Name the person who acts",
        paragraphs: [
          "Reminders that go to nobody in particular are ignored. Pick one person per document, usually the one who handles the household's paperwork, and make sure the reminder lands in their inbox.",
        ],
      },
      {
        heading: "5. Close the loop on renewal",
        paragraphs: [
          "When a document is renewed, enter the new expiry date straight away so the cycle starts again. When a document is no longer needed, remove it. A list that still shows the car you sold trains you to ignore it.",
        ],
      },
      {
        heading: "Paper, spreadsheet or app",
        paragraphs: [
          "Paper is fine for step 1 and 2 and weak at step 3, because paper cannot remind you. A spreadsheet handles the data well but still waits for you to open it. A calendar can remind you, but entering three reminders per document by hand is the step most people skip. A dedicated app does steps 2 to 5 for you.",
        ],
      },
      {
        heading: "The same system in DocVault",
        list: [
          "Collect: take a photo of each document",
          "Record: type, name and date are read for you, and you add who it belongs to",
          "Lead times: 90, 30 and 7 days by default, adjustable in the settings",
          "Person who acts: reminders go to your email",
          "Renewal: enter the new date and the reminders start over",
        ],
      },
    ],
    faq: [
      {
        question: "How often should I review the system?",
        answer:
          "Once a year is enough if the reminders work. Use the review to add new documents and remove ones you no longer hold.",
      },
      {
        question: "What about documents that never expire?",
        answer:
          "Keep them safe and leave them out of the reminder system. Certificates and deeds need storage, not tracking.",
      },
    ],
    cta: {
      title: "Set the system up in an evening",
      body: "Scan your household's documents one by one. DocVault handles the dates and the reminders from there.",
    },
  },

  "personal-document-management-software-for-mac": {
    navTitle: "Document management for Mac",
    label: "For Mac",
    title: "Personal document management software for Mac",
    description:
      "DocVault runs in the browser, so it works on a Mac with nothing to install. See how it fits with your iPhone and what it does not do.",
    h1: "Personal document management on a Mac, with nothing to install",
    intro:
      "If you are looking for personal document management software for Mac, you probably want your household's documents in order on the computer you already use. DocVault runs in the browser, so it works on a Mac in Safari, Chrome or Firefox without an installer.",
    sections: [
      {
        heading: "How DocVault works on a Mac",
        paragraphs: [
          "Open DocVault in your browser and sign in. You see your documents sorted by what expires next. To add one, type in the details or choose a photo of the document from your Mac. DocVault reads the type and the expiry date from the image and sets the reminders.",
          "It reads image files such as JPEG and PNG. PDF files are not supported yet.",
        ],
      },
      {
        heading: "Scan with your iPhone, check on your Mac",
        paragraphs: [
          "The quickest way to add a document is the phone camera. Sign in to the same account on both devices, and the document list and the reminders appear on the Mac as well.",
          "The scan itself stays on the iPhone, because scans are stored only on the device that took them. On the Mac you see the name, the owner and the date, which is what you need to act.",
        ],
      },
      {
        heading: "Keep it in the Dock",
        paragraphs: [
          "In Safari on a recent version of macOS, choose File and then Add to Dock. DocVault then opens in its own window, like an app.",
        ],
      },
      {
        heading: "What it is not",
        paragraphs: [
          "DocVault is not a native Mac app and is not in the Mac App Store. It does not index the files in your Documents folder or in iCloud Drive. If you want an archive that lives in the Finder, a native document manager is the better fit. DocVault covers one job: knowing when things expire and telling you in time.",
        ],
      },
    ],
    faq: [
      {
        question: "Is there a DocVault app for Mac?",
        answer:
          "No. DocVault is a web app that runs in the browser on macOS. In Safari you can add it to the Dock so it opens in its own window.",
      },
      {
        question: "Does it sync between iPhone and Mac?",
        answer:
          "Your document list and reminders are in your account and appear on every device you sign in on. Scans stay on the device that took them.",
      },
      {
        question: "Which browsers are supported?",
        answer: "Current versions of Safari, Chrome, Firefox and Edge.",
      },
    ],
    cta: {
      title: "Open it on your Mac now",
      body: "Create a free account and add the first document. No download, no card.",
    },
  },
};
