# TalentProbe

AI mock-interview app, branded "InterviewIQ.AI" in the UI. A user logs in with Google, optionally uploads a PDF resume, gets 5 AI questions based on it, answers by voice or text, and receives a scored report.

## Commands

Everything runs from `client/`, a single Next.js app containing both pages and API.

- `npm run dev`: http://localhost:3000
- `npm run build` / `npm start`
- `npm run lint`: 7 errors remain in older UI code (mainly `Step2Interview.jsx`)
- `npx tsc --noEmit`: must pass

There are no automated tests.

`server/` is the old Express backend. Nothing in `client/` uses it; it is kept only until the new API is live. Do not add features there.

## Stack

- Next.js 16 (App Router), React 19, Tailwind 4, Redux Toolkit, Firebase Auth, Recharts, jsPDF
- API: TypeScript (strict), Mongoose 9, jose for JWTs, unpdf for reading PDFs
- UI code is still JavaScript (`allowJs`)
- AI: OpenRouter, model `openai/gpt-4o-mini`, called only through `src/server/openRouter.ts`
- Hosting: Vercel (https://talentprobe-peach.vercel.app)

## Environment variables (`client/.env`, gitignored)

- Browser: `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_STRIPE_PUBLIC_KEY`. Baked in at build time, so changing one needs a redeploy.
- Server only: `MONGODB_URL`, `JWT_SECRET`, `OPENROUTER_API_KEY`. Never add the `NEXT_PUBLIC_` prefix to these. Write `$` as `\$` in `.env`.

## Layout (`client/src`)

- `app/`: routes, layout, `providers.jsx`; `app/api/**/route.ts` is the API
- `server/`: server-only code (database, models, session, Firebase check, OpenRouter). Never import it from UI code.
- `views/`: screens. `components/`: shared UI. Both are client components (`"use client"`).
- Never create `src/pages`: Next.js would treat it as the Pages Router.

## How it fits together

- Login: `views/Auth.jsx` opens the Firebase popup and posts the ID token to `/api/auth/google`. The server verifies it (`server/firebase.ts`), never trusts identity from the request body, finds or creates the user, and sets a 7-day `httpOnly`, `sameSite=lax` cookie (`server/session.ts`).
- Protected API routes start with `await requireUserId()`, then `await connectDb()`.
- Errors: throw `HttpError(status, message)`; `errorResponse` turns anything thrown into `{ message }`.
- Ownership: load interviews with `findOwnInterview(id, userId)`, never by ID alone.
- AI replies in JSON: use `parseAiJson`, which handles code fences.
- Resumes: at most 4 MB (Vercel's request limit is 4.5 MB), read in memory, never stored.
- Interview UI: `InterviewPage.jsx` moves through `Step1SetUp`, `Step2Interview`, `Step3Report`. For the mic, call `syncMic()` after changing its refs; it alone decides whether to listen.
- Credits: users start with 100; generating questions costs 50.
- DNS: `server/db.ts` switches to public DNS when Node only sees a loopback DNS server, which breaks `mongodb+srv://` on the main dev PC.

## Status (2026-12-22)

### Needed before login works, outside the code

- [ ] MongoDB Atlas: the hostname in `MONGODB_URL` does not exist (cluster paused or deleted).
- [ ] Vercel: add all five variables above. The live site is still the old Vite build.
- [ ] Firebase: add `talentprobe-peach.vercel.app` to Authentication > Settings > Authorized domains.

### Known gaps

- Payments do not work: `Pricing.jsx` calls `/create-checkout-session`, which does not exist.
