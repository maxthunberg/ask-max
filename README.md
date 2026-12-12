# Ask Max

Ask Max is Max Thunberg's portfolio site with "Digital Max": a chat where visitors can ask an AI version of Max about his work, UX leadership and how he thinks.

## How it works

- **Frontend**: a Next.js app (`app/`, `components/`) that renders the start page and the chat. Built as a static site and hosted on Vercel.
- **Backend**: one Supabase Edge Function (`supabase/functions/make-server-2b0a7158/`) written with Hono. It calls the OpenAI API and keeps nothing about visitors except daily usage counters.
- **Knowledge**: everything Digital Max knows lives in `supabase/functions/make-server-2b0a7158/knowledge-data.ts`. The whole knowledge base is sent with every message (it is small enough), so there is no vector search.

### Chat features

- Answers in English or Swedish and switches the page language to match the visitor.
- **Visitor memory**: a short brief about who the visitor is, kept in the browser and sent with each message. The server stores none of it.
- **Company links**: `?who=<company>&listing=<job listing URL>&role=designer|lead` tailors the chat to a company and role. The company and listing are looked up on each visit and never stored.
- **Fit check**: an honest summary of how well Max fits what the visitor is hiring for.
- **Hand-off**: the visitor can send the conversation to the real Max by email (Resend).

## Running locally

```bash
npm install
npm run dev
```

The frontend talks to the deployed Edge Function, so the chat works locally without running the backend.

## Deploying the backend

The function lives in `supabase/functions/make-server-2b0a7158/` and its settings in `supabase/config.toml`:

```bash
npx supabase functions deploy make-server-2b0a7158 --project-ref <project ref>
```

The daily limits use a small database function. Run `supabase/migrations/20261212120000_kv_increment.sql` once in the Supabase SQL editor (or with `supabase db push`). Until it's installed the limits still work, just not atomically.

### Secrets (set in Supabase, never in the code)

| Secret | What it's for |
|---|---|
| `OPENAI_API_KEY` | Chat answers, language detection, company lookups |
| `RESEND_API_KEY` | Hand-off emails |
| `HANDOFF_TO`, `HANDOFF_FROM` | Who hand-off emails go to and come from |
| `LOGO_DEV_TOKEN` | Company logos (logo.dev publishable key, it ends up in the browser) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Set by Supabase, used for the usage counters |

The Supabase project id and anon key in `utils/supabase/info.tsx` are public by design: they are what the browser uses to call the function.

## Limits and privacy

- Daily caps on everything that costs money, both for all visitors together and per visitor (by a daily-salted hash of the IP, the IP itself is never stored): chat messages, company lookups and hand-offs. Counting is atomic, so simultaneous requests can't slip past a cap.
- Chat messages are limited to 2000 characters.
- Visitor messages are not written to the server logs.
- With cookie consent, chat texts are sent to Google Analytics with emails, phone numbers, ID numbers, links and the visitor's name scrubbed out first.

## Images in the chat

See `public/images/knowledge/README.md`.
