// Fills a local demo account with sample documents, folders and
// subscriptions, so the vault, the overview and the reminders have
// something to show.
//
//   npm run db:seed-demo
//
// Reads DEMO_EMAIL and DEMO_PASSWORD from .env.local. Running it again
// deletes the demo account and creates it fresh. It only ever touches the
// account with that exact email address.
//
// Meant for development and screenshots. A public deployment should not
// share one account between visitors: they would see each other's uploads.
import { neon } from "@neondatabase/serverless";
import { hashPassword } from "better-auth/crypto";
import { randomUUID } from "node:crypto";
import { config } from "dotenv";

config({ path: [".env.local", ".env"], quiet: true });

const { DATABASE_URL, DEMO_EMAIL, DEMO_PASSWORD } = process.env;
if (!DATABASE_URL || !DEMO_EMAIL || !DEMO_PASSWORD) {
  console.error("Set DATABASE_URL, DEMO_EMAIL and DEMO_PASSWORD in .env.local first.");
  process.exit(1);
}
if (DEMO_PASSWORD.length < 8) {
  console.error("DEMO_PASSWORD must be at least 8 characters.");
  process.exit(1);
}

const sql = neon(DATABASE_URL);
const DAY = 86_400_000;
const today = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()));
const inDays = (days) => new Date(today.getTime() + days * DAY).toISOString().slice(0, 10);

// Deleting the user cascades to sessions, accounts, documents, files, folders and logs.
await sql`delete from "user" where email = ${DEMO_EMAIL}`;

const userId = randomUUID();
await sql`
  insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt", locale, "premiumUntil")
  values (${userId}, 'Demo', ${DEMO_EMAIL}, true, now(), now(), 'de', now() + interval '1 year')`;
// Premium for a year: the demo holds more than the 5 free documents.
await sql`
  insert into account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
  values (${randomUUID()}, ${userId}, 'credential', ${userId}, ${await hashPassword(DEMO_PASSWORD)}, now(), now())`;

const folders = {};
for (const name of ["Familie", "Auto", "Haushalt"]) {
  folders[name] = randomUUID();
  await sql`insert into folder (id, "userId", name, "createdAt") values (${folders[name]}, ${userId}, ${name}, now())`;
}

// Spread across urgency levels so every colour and the 12 month chart have data.
const documents = [
  { type: "PASSPORT", title: "Reisepass", holder: "Anna", days: 27, folder: "Familie", notes: "Neuer Termin im Bürgeramt nötig" },
  { type: "ID_CARD", title: "Personalausweis", holder: "Max", days: 412, folder: "Familie" },
  { type: "PASSPORT", title: "Kinderreisepass", holder: "Lena", days: 64, folder: "Familie" },
  { type: "DRIVER_LICENSE", title: "Führerschein", holder: "Max", days: 2190, folder: "Auto" },
  { type: "VEHICLE", title: "Hauptuntersuchung", days: 5, folder: "Auto", notes: "TÜV Termin buchen" },
  { type: "INSURANCE", title: "Kfz Versicherung", days: 46, folder: "Auto", notes: "Kündigungsfrist 1 Monat vor Ablauf" },
  { type: "INSURANCE", title: "Hausratversicherung", days: 203, folder: "Haushalt" },
  { type: "WARRANTY", title: "Garantie Waschmaschine", days: 331, folder: "Haushalt" },
  { type: "WARRANTY", title: "Garantie Laptop", days: -12, folder: "Haushalt" },
  { type: "SUBSCRIPTION", title: "Musik Streaming", days: 9, amount: 1099, currency: "EUR", recurrence: "MONTHLY" },
  { type: "SUBSCRIPTION", title: "Cloud Speicher", days: 140, amount: 2999, currency: "EUR", recurrence: "YEARLY" },
  { type: "SUBSCRIPTION", title: "Fitnessstudio", days: 21, amount: 3490, currency: "EUR", recurrence: "MONTHLY" },
];

for (const doc of documents) {
  await sql`
    insert into document
      (id, "userId", type, title, "holderName", "expiresOn", source, notes, "folderId",
       "amountCents", currency, recurrence, "createdAt", "updatedAt")
    values
      (${randomUUID()}, ${userId}, ${doc.type}::"DocumentType", ${doc.title}, ${doc.holder ?? null},
       ${inDays(doc.days)}::date, 'MANUAL'::"DocumentSource", ${doc.notes ?? null},
       ${doc.folder ? folders[doc.folder] : null}, ${doc.amount ?? null}, ${doc.currency ?? null},
       ${doc.recurrence ?? "NONE"}::"Recurrence", now(), now())`;
}

console.log(`Demo account ready: ${DEMO_EMAIL} with ${documents.length} documents and ${Object.keys(folders).length} folders.`);
