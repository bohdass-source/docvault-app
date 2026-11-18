# DocVault

Expiry reminders for a household's documents. Take a photo of a passport, an insurance policy or a warranty: DocVault reads the type and the expiry date on the device, files it, and emails you 90, 30 and 7 days before it runs out.

Mobile first web app, in English and German.

## What it does

- **Scan.** A photo or PDF is read in the browser: PDFs by their text layer, scanned PDFs and photos by an OCR engine compiled to WebAssembly. Passports and ID cards are read from the machine readable zone, and the expiry date is checked against its control digit. Other documents are read from the date printed next to an expiry label. Every result is shown for confirmation before it is saved.
- **Vault.** Documents sorted by what expires next, grouped by type or by your own folders, with notes and one attached file each (photo, scan or PDF).
- **Subscriptions.** Price, currency and a monthly or yearly renewal date that moves forward by itself.
- **Reminders.** A daily job sends one digest email per user. Lead times are adjustable per account and per document. Runs are idempotent and catch up after a missed day.
- **Overview.** What is urgent, what expires in the next twelve months, what subscriptions cost per month.
- **Account.** Email confirmation, password reset and change, export of all data as one file, self-service deletion.

## Privacy

- Every query is scoped to the signed in user. One account cannot read another account's documents, files or folders.
- Files are stored encrypted (AES-256-GCM) and have no public address. They are released only to the owner of the document, through a server action that checks ownership.
- The text in a photo is read on the device and is not sent to any third party.
- The encryption key is held by the service, which is what makes password reset by email possible. The operator could technically read a file. The privacy notice in the app says so.

## Stack

Next.js 16 (App Router, Server Components, Server Actions, cache components), TypeScript, Tailwind CSS 4, Prisma 7 with Postgres on Neon, Better Auth, Resend, Stripe (prepared, not active), Tesseract.js, Vitest. Deploys to Vercel.

## Run it locally

Requires Node 24 or newer and a Postgres database (a free Neon project works).

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`. The app refuses to start without `DATABASE_URL`, `BETTER_AUTH_SECRET`, `FILE_ENCRYPTION_KEY` and `NEXT_PUBLIC_APP_URL`. Everything else is optional: without Resend, emails are printed to the server console, so sign up, confirmation and password reset still work locally.

```bash
npm run db:migrate
npm run dev
```

Open http://localhost:3000.

### Demo data

Add `DEMO_EMAIL` and `DEMO_PASSWORD` to `.env.local`, then:

```bash
npm run db:seed-demo
```

This creates (or recreates) one account with twelve sample documents, three folders and three subscriptions. Use it for local testing and screenshots only. A public deployment should not share one account between visitors, because they would see each other's uploads.

### Checks

```bash
npm run check
```

Type check, lint and unit tests (date extraction, machine readable zone, reminder scheduling, subscription renewal).

## Not built yet

- Payments and the 14 day trial (Stripe code is in place but switched off)
- An assistant that answers from the user's own documents
- Native iOS and Android apps
- Sharing a vault with family members
