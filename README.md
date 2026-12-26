# TutorOS

Most AI tutors forget you when the chat ends. This one remembers.

TutorOS keeps track of what a student understands and where they went wrong. When they come back, it
brings up the old mistake, quotes what they wrote, and checks whether it is fixed.

![The knowledge map, with a mistake remembered from an earlier session](docs/screenshot.jpg)

> **Status:** in active development. The demo covers a little calculus with one sample student. See
> [Current limits](#current-limits).

## Try the story

1. Open the study page. The tutor already remembers a mistake: the student left out the "+ C" in an
   integral.
2. Answer correctly: _"The integral of 2x is x squared + C, because a constant disappears when you
   differentiate."_
3. The mistake is marked as cleared, and the page shows what was saved.

## How the memory works

The AI does not decide what a student knows. It only grades answers, and code does the rest:

- **Every claim needs a quote.** The model must quote the student's exact words. If the words are not
  in their message, the claim is dropped.
- **Mastery is earned.** It takes at least three correct answers, each given when a review is due, so
  repeating an answer in one sitting does not count. A wrong answer takes mastery away.
- **Knowledge fades.** Each correct answer doubles the time until the next review. Mastered ideas past
  that date show as fading.
- **Every change has a reason.** Each update is stored with the message that caused it.

The rules are in [`evidence.ts`](apps/api/src/memory/evidence.ts), and
[`memory.service.ts`](apps/api/src/memory/memory.service.ts) saves each turn in one transaction.

To know which idea a message is about, the API searches by meaning. "How steep is a curve at one spot"
finds Derivatives although they share no words. This uses a small free model that runs on your own
computer, and falls back to matching words if the model can't load.

## Stack

TypeScript · Claude · NestJS · Next.js · PostgreSQL · Prisma · Zod · pnpm workspaces

| Path               | Contents                                                |
| ------------------ | ------------------------------------------------------- |
| `apps/api`         | Tutor, memory and knowledge API                         |
| `apps/web`         | Study page, knowledge map, review queue and memory page |
| `packages/schemas` | Database schema, migrations and sample data             |

## Run it

Needs Node.js 24, pnpm 10 and Docker.

```bash
pnpm install                                          # install everything
cp packages/schemas/.env.example packages/schemas/.env
cp apps/api/.env.example apps/api/.env                # then add ANTHROPIC_API_KEY
docker compose up -d                                  # start Postgres
pnpm --filter @tutor-os/schemas db:generate           # create the database client
pnpm --filter @tutor-os/schemas db:migrate            # create the tables
pnpm --filter @tutor-os/schemas db:seed               # load the sample student

pnpm --filter api start:dev                           # API on http://localhost:3001
pnpm --filter web dev                                 # web app on http://localhost:3000, in a second terminal
```

Replies use Claude Haiku, the cheapest Claude model. Set `ANTHROPIC_MODEL` to change it. Without a key
everything except the chat works. The first start also downloads the 23 MB search model.

## Tests

```bash
pnpm --filter api test        # unit tests
pnpm --filter api test:e2e    # the memory story on the database in DATABASE_URL
pnpm --filter api test:search # 18 example messages against the search model and the sample data
```

The end-to-end tests use a scripted model, so they cost nothing, and they remove the data they create.

## Current limits

- There are no user accounts or usage limits, and everyone shares the sample student. Do not put it
  online as it is.
- Students can see what the tutor remembers, but can't correct it yet.
