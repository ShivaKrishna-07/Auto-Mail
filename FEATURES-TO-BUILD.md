# Features to build

> Temporary build plan. When every feature below is built, delete this file and the Roadmap line in README.md that links to it.

Six features, all shown in the pitch video:

1. **Morning brief**: a one-minute summary of today, to read or to listen to.
2. **Promise keeper**: who owes you a reply and what you owe them, with the follow-up already drafted.
3. **Job board**: every application on one board (applied, interview, offer).
4. **Money radar**: subscriptions and bills, plus a warning before a free trial charges you.
5. **One-swipe cleanup**: clears out the newsletters you never read.
6. **Undo log**: nothing is sent or deleted without you, and every step is shown and can be undone.

They are listed in the pitch order. The order to build them in is at the end of this file, and it's different: the undo log comes first.

---

## Design reference

The pitch video is the design spec. Its scenes are in `C:\Users\shiva\Documents\motionkit\src\projects\automail\scenes\` (`Brief.tsx`, `Promise.tsx`, `Jobs.tsx`, `Money.tsx`, `Clean.tsx`, `Trust.tsx`), and the shared parts are in `ui.tsx` next to them. That repo is a reference only: don't change it and don't copy its Remotion code. Rebuild each screen with the app's own components, tokens and framer-motion.

How the video's parts map to the app:

| In the video (`ui.tsx`) | In the app |
| --- | --- |
| `Button tone="ink"` / `"primary"` / `"outline"` / `"soft"` | `<Button>` (default, ink) / `variant="primary"` / `variant="outline"` / `variant="secondary"` from `components/ui/button.tsx` |
| `Badge tone="neutral" \| "primary" \| "success" \| "danger" \| "warn" \| "ink"` | `<Badge variant="secondary" \| "default" \| "success" \| "destructive" \| "warn" \| "ink">` from `components/ui/badge.tsx` |
| `CatChip` | `<Badge className={getCategoryColor(cat)}>` plus a dot with `getCategoryStyle(cat).dot` (`utils/category.ts`) |
| `MicroLabel` | the `micro-label` utility |
| `IconTile` | a `size-11 rounded-xl grid place-items-center` tile with `bg-primary-soft text-primary-ink` (or `bg-warn-soft text-warn`, `bg-success-soft text-success`, `bg-cat-finance-soft text-cat-finance-ink`) |
| `Avatar` | `components/ui/avatar.tsx` (colour picked from the initial) |
| `SHADOW.card` / `soft` / `lift` | `shadow-card` / `shadow-soft` / `shadow-lift` |
| `spr(f, at, { damping, stiffness })` | framer-motion `transition={{ type: 'spring', damping, stiffness }}` with the same numbers |
| `GLIDE`, `Word` rising in | `ease-glide` / `[0.16, 1, 0.3, 1]`, `animate-rise` with an `animationDelay` |
| `Waveform` | a new `components/ui/waveform.tsx` (bars, coloured up to the progress) |

Tokens from `frontend/src/app/globals.css` used below: `bg-background`, `bg-card`, `bg-secondary`, `text-foreground`, `text-ink-2`, `text-muted-foreground`, `text-faint`, `border-border`, `border-line-soft`, `bg-row-active`, `bg-primary`, `bg-primary-soft`, `text-primary-ink`, `bg-success`, `bg-success-soft`, `text-success`, `bg-warn-soft`, `text-warn`, `bg-danger-soft`, `text-destructive`, `bg-highlight`, the `cat-*` colours (`bg-cat-job`, `bg-cat-finance-soft`, `text-cat-newsletter-ink`…), `shadow-card` / `shadow-soft` / `shadow-lift`, and the utilities `micro-label`, `press`, `canvas-glow`, `dot-grid`, `animate-rise`, `animate-pop`, `animate-slide-in`, `animate-dot`, `ease-glide`, `ease-spring`. Use tokens only, never raw colours, so dark mode keeps working.

## Rules for every feature

- **Facts come from the email.** Any quote, amount, date or name the AI extracts must be found in the email text by code before it's saved. If it isn't there, drop it.
- **Code does the maths.** The model returns date words ("by Friday") and amounts as written ("₹1,299.00"); code turns them into dates (chrono-node, luxon) and integer minor units. The model never adds up totals or works out dates.
- **AI only where judgement is needed.** Counting, ranking, matching and scheduling are code. Cleanup uses no AI at all.
- **Every Gmail write goes through the undo log** (feature 6). Sends wait for the user's OK.
- **AI is lazy and budgeted**, like the current summaries: cheap code filters run first, and a per-user daily cap stops runaway cost.
- **Every screen has loading, empty and error states**, and every animation has a reduced-motion version.

---

## Step 0: shared foundation

Build this first. Every feature below needs some of it.

### 0.1 A real job queue

Use **pg-boss**. It runs on the Postgres we already have (Supabase), so there's no Redis to add, and it gives retries, cron schedules, delayed jobs and singleton keys (one job per user per day).

- `backend/src/jobs/boss.ts` creates `new PgBoss(ENV.DATABASE_URL)` and starts it from `index.ts`. Use Supabase's direct or session-mode connection string; transaction-mode pooling breaks the session features pg-boss relies on.
- One file per job in `backend/src/jobs/` (`sync.job.ts`, `brief.job.ts`, …).
- Move sync into a `sync` job and replace the in-memory `activeSyncs` map with a `sync_runs` table (`user_id`, `status`, `total`, `processed`, `message`, `error`, `started_at`, `finished_at`). `GET /api/sync/status` reads the latest row, so the frontend doesn't change.
- A `tick` cron every 15 minutes drives the time-based jobs (morning brief, money alerts) per user, in the user's time zone.
- Free Render instances sleep, and a sleeping server runs no cron. Either use an always-on instance or keep the "build it on first open" fallbacks described below.

### 0.2 Sync fixes the features depend on

- Page through `users.history.list` with `nextPageToken`, process every new ID, and save the new `historyId` only after everything is stored (today the history path keeps 50 IDs and skips the rest).
- Handle `labelsAdded`, `labelsRemoved` and `messagesDeleted` in history, not only `messagesAdded`. Cleanup needs fresh `UNREAD` labels, and the undo log needs to know what is still in the inbox.
- Store more headers in `emails.headers`: `From` (parsed into name and address), `Cc`, `List-Unsubscribe`, `List-Unsubscribe-Post`, `List-Id`. Add `parseAddress()` to `utils/parser.ts`.
- Check "already stored?" by `(user_id, id)`, and add indexes: `(user_id, internal_date DESC)`, `(thread_id)`, and GIN on `label_ids`.

### 0.3 Fix folder sorting

Jobs, money and cleanup read the Job, Finance and Newsletter folders, so the wiring bug in INTERVIEW.md question 54 must be fixed first: return `res.count` / `res` in `inbox.service.ts`, count `category IS NULL OR category = 'Uncategorized'`, fix the `/thread/` path, and make `categorizeEmail` throw instead of returning Professional on errors. Then add a `categorize` job that sorts new mail in batches of 20 after each sync, within the daily budget, so folders are ready before anyone opens them.

### 0.4 A JSON helper for AI extraction

Add `generateJson<T>(prompt, zodSchema, responseSchema)` next to `withGeminiFallback` in `utils/gemini.util.ts`:

```ts
const res = await withGeminiFallback(ai => ai.models.generateContent({
  model: 'gemini-2.5-flash',
  contents: prompt,
  config: {
    responseMimeType: 'application/json',
    responseSchema,                       // the SDK's schema object
    temperature: 0.2,
    thinkingConfig: { thinkingBudget: 0 }, // extraction doesn't need thinking, and thinking is billed as output
  },
}));
return zodSchema.parse(JSON.parse(res.text ?? '')); // throws: never save a failure as data
```

Also add:

- `zod` to the backend.
- `quoteInText(quote, text)` in `utils/parser.ts`: compares after collapsing whitespace and quotes, and is used by every extractor.
- An `ai_usage` table (`user_id`, `day`, `calls`, `input_tokens`, `output_tokens`, filled from `response.usageMetadata`) and a daily cap per user, checked before each call.

### 0.5 User settings

A `user_settings` table (one row per user): `timezone`, `brief_time` (default `07:30`), `brief_enabled`, `brief_skip_weekends`, `trial_warning_days` (3), `waiting_days` (2), `email_copy` (off). The frontend sends `Intl.DateTimeFormat().resolvedOptions().timeZone` after login. Use **luxon** for time zone maths and **chrono-node** to parse date words.

### 0.6 Frontend scaffolding

- One folder per feature, like the existing ones: `features/<feature>/{pages,components,hooks,services}`. Thin routes in `app/dashboard/<feature>/page.tsx`.
- New items in the "Workspace" list in `Sidebar.tsx`: Morning brief (`Sun`), Promises (`Handshake`), Job board (`Briefcase`), Money radar (`Wallet`), Cleanup (`MailX`), Activity (`History`). They get the same `layoutId="sidebar-active"` indicator.
- `frontend/src/lib/motion.ts` with the video's springs, so every screen moves the same way:

```ts
export const spring = {
  card: { type: 'spring', damping: 18, stiffness: 140 } as const,  // big cards entering
  item: { type: 'spring', damping: 15, stiffness: 190 } as const,  // list items and brief cards
  pop:  { type: 'spring', damping: 12, stiffness: 240 } as const,  // badges, counters, checks
  snap: { type: 'spring', damping: 28, stiffness: 320 } as const,  // indicators (matches the inbox and sidebar)
};
export const glide = [0.16, 1, 0.3, 1] as const;
```

- Shared components in `components/ui/`: `count-up.tsx` (framer-motion `animate` into a motion value, rendered with `Intl.NumberFormat` and `tabular-nums`), `empty-state.tsx`, `skeleton.tsx`, `icon-tile.tsx`, `waveform.tsx`, `swipe-to-confirm.tsx`.
- Use `useReducedMotion()` from framer-motion in every animated component. The CSS animations already turn off under `prefers-reduced-motion` in `globals.css`.

---

## 1. Morning brief

**What the user gets:** every morning at their chosen time, a one-minute brief of the 3 to 5 things that matter today, each with a one-tap action, to read or to listen to.

**Design reference:** `scenes/Brief.tsx`. A phone at 7:30 shows "Morning brief · Monday, Dec 8 · 1 min", "Good morning", "3 things matter today", then cards for an interview (Add to calendar), rent due (Pay now) and "Maya is waiting for you · 9 days" (Reply). Beside it: "Every morning · 7:30 AM", the headline "Your day, in one minute.", two pills (Read it / Listen), and on Listen a player card with a big play button, a waveform and `0:12 / 1:00`, plus a dark mini player at the bottom of the phone.

### The UI

**Placement.** `/dashboard/brief` (`features/brief/pages/BriefPage.tsx`), first item in the sidebar's Workspace list. Between 5 AM and noon the Inbox shows a dismissible banner, "Your morning brief is ready", until the brief is opened.

**Layout.** On desktop, the page uses `canvas-glow` with a `dot-grid` layer and two columns:

- **Left, the brief** (`max-w-[430px]`, phone width):
  - a header with `Logo`, "Morning brief" (`text-[22px] font-extrabold`), and "Monday, Dec 8 · 1 min" in `text-muted-foreground`;
  - the greeting (`text-[34px] font-extrabold tracking-[-0.03em]`) and the headline ("3 things matter today.");
  - the item cards.
- **Right, the hero:**
  - `micro-label text-primary` "Every morning · 7:30 AM";
  - "Your day, in one minute." at `text-[64px] font-extrabold tracking-[-0.05em] leading-[1.02]`, with "one minute." in `text-primary`;
  - the Read/Listen pills and the player card.

On mobile it's one column, and the player becomes a sticky mini player at the bottom.

**Components** (`features/brief/components/`):

- `BriefItemCard`: a `Card` with `rounded-2xl shadow-card p-[18px] gap-2`. It holds:
  - a category badge (`getCategoryColor` plus a dot);
  - the title (`text-[20px] font-extrabold tracking-[-0.02em]`) and the sub line (`text-muted-foreground`);
  - an action button (`variant="secondary" size="sm"`) with `CalendarPlus`, `IndianRupee`, `Reply`, `Handshake` or `ExternalLink`.
- `ModePills`: two `rounded-full` pills. The active one is `bg-foreground text-background` and the other is `bg-card shadow-card`. The active background is a `motion.span` with `layoutId="brief-mode"`, so it slides between the pills.
- `BriefPlayer`: a `Card` with `rounded-[28px] shadow-lift p-7`. It holds:
  - a `size-[72px] rounded-full bg-primary` play/pause button;
  - "Morning brief" and `0:12 / 1:00` in `tabular-nums text-muted-foreground`;
  - a `Waveform`.
- `MiniPlayer`: `fixed bottom-4 inset-x-4 rounded-2xl bg-foreground text-background`, with a `bg-background` round button and a waveform in primary tints.

**States:**

- *Loading*: a greeting skeleton and three `h-[132px] rounded-2xl bg-secondary animate-pulse` cards.
- *Being made* (the job is running): "Putting your brief together…" with the three `animate-dot` dots used on the categorize screen; the query polls every 3 s with `refetchInterval` until the brief is ready.
- *Not time yet*: "Your brief comes at 7:30", with a "Make it now" button.
- *Empty*: a `Sun` tile in `bg-success-soft text-success`, "Nothing needs you today.", and "Enjoy the quiet. I'll check again tomorrow at 7:30." No AI call is made for an empty day.
- *Error*: yesterday's brief, dimmed, with `<Badge variant="warn">Couldn't refresh at 7:30</Badge>` and a "Try again" button. If Gmail is disconnected, show a reconnect card instead.
- *Audio error*: fall back to the browser voice. If no voice exists, hide "Listen".

**Motion:**

- Cards enter with a stagger (`staggerChildren: 0.08`): each goes from `{ opacity: 0, y: 40, scale: 0.9 }` to rest with `spring.item`, the same `damping: 15, stiffness: 190` as the scene.
- Greeting and headline use `animate-rise` with 0 ms and 60 ms delays.
- The mode pill background slides with `spring.snap`, and the pills use `press` for the springy click.
- The player appears on Listen from `{ opacity: 0, y: 60, scale: 0.92 }` with `{ damping: 16, stiffness: 170 }`, `transformOrigin: 'top left'`.
- While playing, the play button's ring pulses: `boxShadow` animates between `0 0 0 10px var(--primary-soft)` and `0 0 0 16px var(--primary-soft)` on a 1.6 s mirror loop, and stops on pause.
- Waveform bars left of the progress are `bg-primary`, the rest `bg-border`; while speaking, bar heights move with a seeded `scaleY` loop.
- **Read-along:** while the brief is spoken, the card being read gets `ring-2 ring-primary/30 bg-row-active` with a `layout` transition, so you can follow along.
- Action success: the button icon swaps to `Check` with `AnimatePresence mode="wait"`, and a sonner toast confirms.
- Reduced motion: no stagger, no pulse, static bars.

### How it works

**Pipeline:**

1. The `tick` finds users whose local time has passed `brief_time` and who have no brief for that local date.
2. It queues `brief-build` with `singletonKey: brief:<userId>:<date>`.
3. The worker runs a quick incremental sync.
4. Code gathers candidates.
5. Code ranks them.
6. One Gemini call writes the words.
7. The brief is saved, then the audio is made (v2).

**Gmail API and scopes:** nothing new. The job reuses the sync (`history.list`, `messages.get`) under `gmail.modify`. "Add to calendar" is a Google Calendar template link (`https://calendar.google.com/calendar/render?action=TEMPLATE&text=…&dates=…&details=…`) that opens a prefilled event the user saves themselves, so there's no Calendar scope.

**Candidates (code, no AI):**

- interviews today or tomorrow from the job board (`next_event_at`);
- bills due today or tomorrow, and trials ending within `trial_warning_days`, from the money radar;
- promises due today or late, and "waiting for you" threads, from the promise keeper;
- new mail since the last brief that is in the inbox, unread, in Personal, Professional or Job, and from someone the user has emailed before (a `SENT` email to that address exists). That last check is a strong "this person matters" signal that costs nothing.

**Ranking (code):**

- Score each candidate: due today +5, late +4, due tomorrow +3, Job or Finance +2, a known person +2, unread +1, minus a little per day of age.
- De-duplicate by thread first.
- Keep the top 5, with at most 2 of one kind. The rest go behind an "and 6 more" link.

**AI prompt.** The model only writes words, from facts given as JSON, never from raw emails:

```
You write a short morning brief for {firstName}. Today is {weekday}, {date} ({timezone}).
Use ONLY the facts in ITEMS. Never add events, people, amounts or times that are not there.
Return JSON with:
- greeting: at most 6 words.
- headline: one sentence saying how many things matter today.
- items: one entry per input item, same ids, same order, each with a title (at most 40 characters) and a sub (at most 60 characters).
- script: what a friendly voice reads aloud in about one minute (120 to 150 words), in the same order, as plain sentences with no lists.
ITEMS:
{items as JSON: id, kind, and facts such as company, role, time, merchant, amount, person, quote, days_waiting}
```

```ts
type BriefOutput = {
  greeting: string;
  headline: string;
  items: { id: string; title: string; sub: string }[];
  script: string;
};
```

Code checks the output: the same ids, the length limits, a script of 100 to 170 words, and every number in a title or sub must appear in that item's facts. On failure it retries once, then falls back to a brief written by code from templates. AI trouble must never mean no brief.

**Actions are attached by code, not by the model:**

- interview: "Add to calendar" (template link), plus the meeting link if there is one;
- bill: "Open bill" (the thread), or "Pay now" if the money radar found a payment link;
- waiting thread: "Reply", which opens `/dashboard/compose?threadId=…`;
- promise: "Follow up", which opens the promise drawer.

**Data:**

```ts
export const briefs = pgTable('briefs', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  forDate: date('for_date').notNull(),                  // the user's local date
  status: varchar('status', { length: 20 }).notNull(),  // building | ready | failed
  greeting: text('greeting'),
  headline: text('headline'),
  items: jsonb('items').notNull(),                      // [{ id, kind, category, title, sub, refId, action: { type, href } }]
  script: text('script'),
  audioKey: text('audio_key'),                          // storage path once the audio exists
  readAt: timestamp('read_at', { withTimezone: true }),
  error: text('error'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({ onePerDay: unique().on(t.userId, t.forDate) }));
```

**Routes** (`routes/brief.routes.ts`, all behind `authMiddleware`):

- `GET /api/brief/today`
- `POST /api/brief/today/rebuild` (at most 3 times a day)
- `POST /api/brief/:id/read`
- `GET /api/brief/:id/audio` (redirects to a signed URL)
- `PUT /api/settings/brief`

**Audio:**

- **v1, the browser voice.** `speechSynthesis.speak(new SpeechSynthesisUtterance(script))` with an `en-IN` or `en-US` voice. `onboundary` gives the character position, which drives the progress and the read-along highlight. It's free, the audio never leaves the device, and there's nothing to store. The downside is that voices differ by device and there's no real waveform, so the bars are decorative.
- **v2, Gemini TTS.** A Gemini text-to-speech model through the same `@google/genai` SDK (`responseModalities: ['AUDIO']` and a prebuilt voice; check the current model name). It returns raw 24 kHz 16-bit mono PCM, which code wraps in a 44-byte WAV header (about 2.9 MB a minute, no ffmpeg needed). Store it in a private Supabase Storage bucket at `briefs/<userId>/<date>.wav`, serve it through a 1-hour signed URL, and delete it after 7 days. The real waveform comes from `AudioContext.decodeAudioData`, with 48 peak bars computed once.

**Libraries:** pg-boss, luxon, zod and `@supabase/supabase-js` (storage, v2) on the backend. framer-motion and sonner on the frontend, which the app already has.

**Cost:** one Flash call a day, about 1.5k input and 400 output tokens, so roughly 4 to 5 cents per user per month at current Flash prices. v1 audio is free; v2 adds one minute of TTS a day.

**Privacy:** the model sees item facts, not email bodies. Audio is deleted after 7 days and brief rows after 30. The email copy of the brief is off by default, because sending even to yourself is still a send.

### Edge cases

- **Time zones, travel and daylight saving.** Compute with luxon. If the browser's zone differs from the saved one, ask before switching.
- **A sleeping server at 7:30.** The tick runs late; if there's still no brief when the user opens the page, build it then.
- **Gmail disconnected** (`invalid_grant`). The status is failed with a reason, and the UI shows the reconnect card.
- **A very busy day.** Show the top 5 plus "and 35 more", linking to the filtered inbox.
- **The same thing in two sources** (an interview email that's also a promise). De-duplicate by thread before ranking.
- **Autoplay rules.** Speech and audio start only from a user tap; iOS Safari needs `speak()` inside the tap handler.
- **No `onboundary` events** on some voices. Estimate progress at 150 words a minute.
- **Weekends.** Respect `brief_skip_weekends`.
- **Emails in other languages.** Facts may be in Hindi or another language; the script stays in the user's chosen language.

### Done when

- [ ] Exactly one brief per user per local day, at the chosen time (tested with two time zones).
- [ ] Every title, sub and number in a brief comes from item facts (a test feeds fake facts and checks nothing new appears).
- [ ] An AI failure gives a code-written brief, never an error page.
- [ ] Read and Listen both work, with read-along, pause and resume, and the mini player on mobile.
- [ ] Loading, being made, not time yet, empty and error states are built.
- [ ] Every action works: the calendar link has the right time and zone, and Reply opens compose in the thread.
- [ ] Settings for time, on/off and skipping weekends.
- [ ] Cost per brief is recorded in `ai_usage`, and animations respect reduced motion.

---

## 2. Promise keeper

**What the user gets:** one board of who owes you a reply and what you owe others, built from your sent and received mail, with a polite follow-up already written and waiting for your OK.

**Design reference:** `scenes/Promise.tsx`. Rahul's email says "I'll send the final contract by Friday." The sentence gets a yellow highlight sweep and a "Promise saved · Due Friday" badge pops in. Then comes a two-column board: "Owed to you" (blue underline) and "You owe" (ink underline), each with a count pill. Cards show an avatar, the name, "said on Dec 2", a due badge ("Due Friday" in warn, "3 days left" in primary, "1 day late" in danger) and the quote. Last, a "Follow-up to Rahul" card rises with a blue ring and a "Written for you" badge, the text types itself in, and the buttons are "Review & send" and "Edit".

### The UI

**Placement.** `/dashboard/promises`, with a sidebar item that shows a small count of late items. In the thread view (`InboxPage.tsx`), a "Promise found" strip appears under any message with a promise. HTML emails render in a sandboxed iframe, so the quote is highlighted in the strip, not inside the email.

**Layout:**

- A header "Promises" with a one-line summary ("2 people owe you, you owe 2").
- Then `grid md:grid-cols-2 gap-10`. Each column header is a `micro-label` plus a count pill (`rounded-full bg-secondary px-2.5 text-[12px] font-extrabold tabular-nums`) over a `border-b-[3px]` line: `border-primary` for "Owed to you" and `border-foreground` for "You owe".

**What each column holds:**

- **Owed to you**: promises other people made to you, and questions you sent that got no reply ("You asked Leo · 4 days").
- **You owe**: promises you made, and emails waiting for your reply ("Maya is waiting for you · 9 days").

**Card** (`PromiseCard`):

- `Card` with `rounded-2xl shadow-soft p-6 gap-3.5`: `Avatar`, name (`font-extrabold`), and "said on Dec 2" or "you said on Nov 28" in `text-muted-foreground`.
- The due badge:
  - `destructive` "1 day late";
  - `warn` "Due today";
  - `default` "3 days left";
  - `secondary` "No date".
- The quote in curly quotes, `text-[17px] font-semibold text-ink-2`.
- Actions show on hover and focus: "Follow up" (ink), "Mark done" (outline), and "Snooze" (ghost, with 1 day, 3 days or next week).

**Follow-up drawer:**

- On desktop, a centred card over the board while the board dims (`opacity-35 blur-[3px] scale-[0.97]`, as in the scene). On mobile, a bottom sheet.
- The card is `rounded-[28px] shadow-lift ring-[3px] ring-primary`.
- Header: `Avatar`, "Follow-up to Rahul", and `<Badge>` with `PenLine` "Written for you".
- Body: an editable textarea prefilled with the draft. When the draft arrives it is revealed character by character over about 0.6 s, with a `w-[3px] bg-primary` caret; this is skipped under reduced motion.
- Buttons: "Review & send" (ink), "Edit" (outline, focuses the textarea), and "Open thread" (ghost).

**States:**

- *Loading*: skeleton cards in both columns.
- *First scan*: a progress line, "Reading the last 60 days for promises… 120 of 400".
- *Empty column*: "Nobody owes you anything right now." / "You're all caught up."
- *Error*: a toast with Retry.
- *Draft error*: the drawer stays open with "Couldn't write the draft. Write your own or try again."

**Motion:**

- Columns fill one after the other (the scene's "who" then "what" timing). Cards go from `y: 50, scale: 0.94` to rest with `{ damping: 16, stiffness: 180 }`.
- Mark done: the card exits right (`x: 80, opacity: 0`), the rest close the gap with `layout` inside `AnimatePresence mode="popLayout"`, and the count pill counts down with `CountUp`.
- The highlight sweep is a `motion.span` with `bg-[linear-gradient(var(--highlight),var(--highlight))] bg-no-repeat`, animating `backgroundSize` from `0% 100%` to `100% 100%` over 0.45 s with the glide ease.
- The "Promise saved" badge pops with `spring.pop` from `scale: 0.6`.
- The drawer rises from `y: 500` with `{ damping: 19, stiffness: 150 }`.

### How it works

There are two detectors.

**1. Waiting for a reply (code only, no AI).** For each inbox thread, look at the last message.

- **"They're waiting for you"** when all of these are true:
  - the last message isn't from you, and you're in To, not only Cc;
  - it isn't a newsletter or notification (no `List-Unsubscribe`, and the folder is Personal, Professional or Job);
  - it asks something (a question mark, or words like "can you", "could you", "please", "let me know");
  - it's older than `waiting_days`, and there's no `SENT` message after it in the thread.
- **"You're waiting for them"**: the last message is yours, asks something, and has had no reply for 3 days.
- Both resolve by themselves when a reply shows up in the thread.

**2. Explicit promises (AI, after a code filter).**

- Only Personal, Professional and Job emails are checked.
- First, quoted history is stripped: lines after "On … wrote:" and lines starting with `>`.
- Then only sentences that match first-person future patterns are kept, for example `/\b(I'll|I will|we'll|we will|I'm going to|will (send|share|confirm|call|get back))\b/i`.
- Those sentences, with one sentence of context on each side, go to the model.

```
Find promises in this email. A promise is a sentence where the writer commits to doing something specific for the reader, such as sending, sharing, confirming, calling or replying.
Not promises: questions, offers that depend on something ("if you want, I can…"), hopes ("hope to"), things already done, and automated messages.
The writer is {senderName}. The reader is {readerName}.
Return JSON: { "promises": [ { "quote": the exact sentence copied from the email, "what": what will be done in 3 to 8 words, "due_text": the time words from the sentence such as "by Friday" or "tomorrow", or null } ] }
Return an empty list if there are none.
EMAIL ({date}):
{sentences}
```

Code then does the rest:

- **Check the quote.** `quoteInText(quote, body)` must pass, or the promise is dropped.
- **Work out the due date.** `due_at = chrono.parseDate(due_text, emailDateInUserZone, { forwardDate: true })`.
- **Pick the direction.** An email with the `SENT` label is "I owe"; any other is "owed to me".

**Resolution:**

- When the promise owner sends a new message, in the same thread or within 14 days in any thread, a tiny check runs: `Does this email do what was promised: "{what}"? Return JSON { "done": boolean, "evidence": exact quote or null }`.
- The model is also told whether the email has an attachment, which is a strong hint for "send" promises.
- A "done" result is shown with a "Not done?" button, so it can be reversed.
- Manual options: "Mark done", "Dismiss" (stored as "not a promise" feedback to tune the filter), and "Snooze".
- Promises without a date close quietly after 30 days. Late ones move to an "Older" list 14 days after the due date.

**Follow-up drafts:**

- Made lazily when "Follow up" is opened, like thread summaries today. A nightly job also pre-writes drafts for up to 3 late items per user, so they really are "already written".
- The prompt follows `draftReply`: the thread summary (made on the fly if missing), the quote, the due date, how late it is, and how many emails the two people have exchanged, asking for a short, friendly, guilt-free nudge in 2 or 3 plain sentences.
- "Review & send" creates an undo-log action that this click approves. The send waits 10 seconds so it can be cancelled, then goes out through `replyToThread`, with an explicit recipient (fixing the reply-to bug from INTERVIEW.md question 11).
- The draft is also created with `users.drafts.create`, so it shows in Gmail.

**Gmail API and scopes:** nothing new. It reads synced inbox and sent mail, and sends through `drafts.send` (100 quota units) or `messages.send`. The first-run backfill is a job running `messages.list` with `in:sent newer_than:60d` and `in:inbox newer_than:60d`, capped at 400 messages, with progress.

**Data:**

```ts
export const promises = pgTable('promises', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  kind: varchar('kind', { length: 20 }).notNull(),           // promise | waiting
  direction: varchar('direction', { length: 20 }).notNull(), // owed_to_me | i_owe
  personName: text('person_name'),
  personEmail: text('person_email').notNull(),
  quote: text('quote'),
  what: text('what'),
  dueText: text('due_text'),
  dueAt: timestamp('due_at', { withTimezone: true }),
  sourceEmailId: varchar('source_email_id', { length: 255 }).notNull(),
  threadId: varchar('thread_id', { length: 255 }).notNull(),
  status: varchar('status', { length: 20 }).notNull().default('open'), // open | done | dismissed | snoozed | expired
  snoozedUntil: timestamp('snoozed_until', { withTimezone: true }),
  resolvedByEmailId: varchar('resolved_by_email_id', { length: 255 }),
  draft: text('draft'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({ noDupes: unique().on(t.userId, t.sourceEmailId, t.quote) }));
```

Add `emails.promise_checked_at`, so an email is never sent to the model twice.

**Routes:**

- `GET /api/promises`
- `POST /api/promises/:id/done`, `/dismiss`, `/snooze` (body `{ until }`)
- `POST /api/promises/:id/draft` (make or remake the draft)
- `POST /api/promises/:id/send` (body `{ body }`; returns the action id)
- `POST /api/promises/scan` and `GET /api/promises/scan/status`

**Jobs:**

- `promise-extract` runs after each sync on new emails, in batches of 20;
- `waiting-refresh` runs after each sync (code only);
- `promise-resolve` runs on new messages from people with open promises;
- `promise-drafts` runs nightly.

**Libraries:** chrono-node, luxon, zod; framer-motion on the frontend.

**Cost:** the code filter means only a small share of emails reach the model, each around 600 input and 100 output tokens. Drafts are about 2k in and 150 out, at most 3 a night. That's a few cents per user per month.

**Privacy:** only the matching sentences and their neighbours go to the model, never the whole email. Stored quotes are the user's own mail and are deleted with their data.

### Edge cases

- **Conditional, vague or joking promises** ("if you need it I'll…", "I'll try"). The prompt filters them, and "Dismiss" feeds the filter.
- **The same promise in quoted replies and forwards.** Strip quoted text first; the unique key stops duplicates.
- **Group emails.** "Owed to you" only counts if you're in To. A promise made to the whole team shows under the person who made it.
- **Delivered in a different thread** (the contract arrives in a new email). The resolution check also looks at new emails from that person.
- **Old promises found in the backfill** more than 30 days late are marked expired quietly.
- **"By end of week" and other time words** are read in the user's time zone. The full date shows in a tooltip.
- **You replied from your phone.** Your reply shows up in `SENT` on the next sync and resolves the item in code.
- **No-reply senders** ("We'll get back to you within 48 hours"). Only keep these for the Job folder, where they're useful.
- **Sending fails** (token revoked). The action fails, the promise stays open, and a toast offers reconnecting.

### Done when

- [ ] Promises are found in received and sent mail, and each stored quote passes `quoteInText`.
- [ ] Due dates come from chrono-node in the user's time zone, with tests for "by Friday", "tomorrow", "next week" and "EOD".
- [ ] Waiting items use no AI and resolve when a reply arrives.
- [ ] The board shows both columns with counts, due badges and every state.
- [ ] The thread view shows "Promise found" with the highlight sweep.
- [ ] A draft opens in a few seconds, can be edited, and sends only after "Review & send", with a 10-second undo, and shows in Activity.
- [ ] Done, dismiss and snooze work and can be undone, and re-running extraction makes no duplicates.

---

## 3. Job board

**What the user gets:** every job application found in the inbox, on one board with three columns (Applied, Interview, Offer), kept up to date as new emails arrive.

**Design reference:** `scenes/Jobs.tsx`.

- Three white columns with coloured dots: Applied in orange (the Job colour), Interview in blue, Offer in green. Each has a count pill and a dashed empty slot ("Waiting for applications", "No interviews yet", "No offers yet").
- Application cards fly in. Each card has a coloured letter tile, the role, the company and an "Applied Dec 2" badge.
- Northwind moves to Interview with a "Thu, 11:00 AM" badge.
- Orbit Studio moves to Offer with "Offer received" and a small confetti burst.

### The UI

**Placement.** `/dashboard/jobs`, with a sidebar item that uses `Briefcase` in `text-cat-job`.

**Layout:**

- A header "Job hunt" with a summary ("12 applications · 3 interviews · 1 offer"), a range filter (30 days, 90 days, all), and "Add manually" (outline).
- The board is `grid grid-cols-3 gap-6`. On mobile it's a horizontal `snap-x` row with columns at `min-w-[85%]`.
- Each column is a `Card` with `rounded-[28px] shadow-card`. Its header has a `size-3 rounded-full` dot (`bg-cat-job`, `bg-primary` or `bg-success`), the title (`text-[18px] font-extrabold`) and a count pill.
- Under the board, a collapsed "Closed (5)" section holds rejected, withdrawn and declined applications.

**Card** (`JobCard`):

- `rounded-2xl bg-card shadow-card p-5`, with a letter tile (`size-11 rounded-xl text-white font-extrabold`, coloured from the company name with the same palette as `Avatar`), the role (`text-[16px] font-extrabold`) and the company in `text-muted-foreground`.
- The badge depends on the status:
  - Applied: `<Badge variant="secondary">` with `Mail`, "Applied Dec 2";
  - Interview: `<Badge>` with `CalendarClock`, "Thu, 11:00 AM", or "Assessment";
  - Offer: `<Badge variant="success">` with `PartyPopper`, "Offer received".
- A small "3 emails" link opens the source emails.
- A menu with: Move to…, Mark rejected, Add to calendar, and "Not a job application".

**Drag and drop:**

- Uses `@dnd-kit/core` with pointer, touch and keyboard sensors, so it's accessible.
- A dragged card lifts with `shadow-lift`, `rotate(2deg)` and `scale(1.03)`, like the scene's lift.
- The target column glows with `ring-[3px]` in its colour.
- Dropping sets the status and `user_locked`, so the AI never moves the card back.

**States:**

- *Loading*: two skeleton cards per column.
- *Empty board*: "No applications yet. When an email like 'Thanks for applying' arrives, it lands here.", with a "Scan my inbox" button that runs the backfill.
- *Empty column*: the scene's dashed slot (`border-2 border-dashed border-border rounded-2xl text-faint`).
- *Scanning*: "Reading job emails… 40 of 120" in the header.
- *Error*: a toast with Retry, and per card "Couldn't read this email" with a retry.

**Motion:**

- Columns enter with a 0.12 s stagger.
- Every card has `layout` and `layoutId={app.id}` inside a `LayoutGroup`, so a status change animates the card from one column to the next (`{ damping: 26, stiffness: 300 }`).
- A new card arrives from `{ opacity: 0, y: -30, rotate: -10, scale: 0.7 }` with `{ damping: 18, stiffness: 170 }`, a simpler version of the scene's arc.
- The receiving column's ring flashes once, and its count pill uses `CountUp`.
- An offer gets a 14-dot burst built with framer-motion (dots fly out along evenly spaced angles in `bg-success`, `bg-primary`, `bg-cat-job` and `bg-cat-notification`, fading as they go), plus a success toast.
- Reduced motion: no fly-in, no burst.

### How it works

**Which emails:**

- The Job folder, plus a code filter so alerts and newsletters cost nothing.
- Skip mail with a `List-Unsubscribe` header ("Jobs you may like") unless the subject matches `/(application|applied|interview|assessment|offer|regret|unfortunately|next steps|shortlisted)/i`.

**AI extraction** (JSON through `generateJson`):

```
This email is about a job. Read it and return JSON:
kind: one of "application_received", "interview_invite", "interview_reschedule", "assessment", "offer", "rejection", "recruiter_outreach", "job_alert", "other".
company: the hiring company as written in the email (not a job board or an applicant system like Greenhouse or Lever), or null.
role: the job title as written, or null.
event_text: for interviews and assessments, the date and time words exactly as written, or null.
meeting_link: a video call link copied from the email, or null.
evidence: the exact sentence that shows the kind.
Use only what the email says. Use null for anything it doesn't say.
EMAIL (received {date}, from {sender}):
Subject: {subject}
{text, up to 4,000 characters}
```

Code checks the `evidence` with `quoteInText`. `next_event_at` comes from chrono-node on `event_text`, using the zone in the email (IST, PST…) or the user's zone.

**Matching (code):**

- The same Gmail thread means the same application.
- Otherwise, compare the normalised company (lower case, no punctuation, legal endings like inc, ltd, pvt, llc and gmbh removed) and the role words (at least half the words shared).
- Otherwise, create a new application.
- For applicant-system senders (greenhouse.io, lever.co, ashbyhq.com, myworkday…), the company comes from the email body, not the sender domain.

**Status rules (code):**

- application_received → Applied; interview_invite, interview_reschedule and assessment → Interview; offer → Offer; rejection → Closed (rejected).
- Status only moves forward automatically, while a rejection closes the card from any column.
- Cards the user moved are never moved again; a new email adds a "New email" dot and a timeline entry instead.
- Applied with no email for 30 days gets a muted "No reply in 30 days" note. It is not closed.

**Data:**

```ts
export const jobApplications = pgTable('job_applications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  company: text('company').notNull(),
  companyKey: text('company_key').notNull(),               // normalised, for matching
  role: text('role'),
  status: varchar('status', { length: 20 }).notNull(),     // applied | interview | offer | closed
  closedReason: varchar('closed_reason', { length: 20 }),  // rejected | withdrawn | declined
  appliedAt: timestamp('applied_at', { withTimezone: true }),
  nextEventAt: timestamp('next_event_at', { withTimezone: true }),
  nextEventKind: varchar('next_event_kind', { length: 20 }), // interview | assessment
  meetingLink: text('meeting_link'),
  userLocked: boolean('user_locked').default(false).notNull(),
  lastEmailAt: timestamp('last_email_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const jobEvents = pgTable('job_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  applicationId: uuid('application_id').references(() => jobApplications.id, { onDelete: 'cascade' }).notNull(),
  emailId: varchar('email_id', { length: 255 }).notNull(),
  kind: varchar('kind', { length: 30 }).notNull(),
  eventAt: timestamp('event_at', { withTimezone: true }),
  evidence: text('evidence'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({ oncePerEmail: unique().on(t.userId, t.emailId) }));
```

**Routes:**

- `GET /api/jobs` (grouped by status)
- `POST /api/jobs` (add manually)
- `PATCH /api/jobs/:id` (status, company, role; sets `user_locked`)
- `DELETE /api/jobs/:id` ("not a job application": soft delete, and its emails are skipped from then on)
- `GET /api/jobs/:id/events`
- `POST /api/jobs/scan` and `GET /api/jobs/scan/status`

**Jobs:**

- `job-extract` after each sync for new Job emails, in batches of 10;
- a first-run backfill with `messages.list` and `q: 'newer_than:120d (application OR applied OR interview OR offer OR "thank you for applying")'`, capped at 300 messages, fetching full bodies only for messages not already stored.

**Gmail API and scopes:** nothing new. "Add to calendar" uses the Google Calendar template link, or an `.ics` download with the `ics` package, so there's no Calendar scope.

**Libraries:** `@dnd-kit/core` and `@dnd-kit/sortable`, chrono-node, luxon, zod, framer-motion's `LayoutGroup`.

**Cost:** about 1.2k input and 120 output tokens per job email. Even 100 job emails a month is a few cents.

**Privacy:** only Job emails go to the model. Offer emails can contain salary, so digits are masked in the stored `evidence` for offers, and salary is never stored.

### Edge cases

- **Job alerts and newsletters.** The `job_alert` kind and the header filter mean no card is made.
- **Recruiter outreach without an application.** Keep these in a small "Recruiters" tray, or hide them with a setting.
- **The same company with two roles** gets two cards. The same role posted twice gets one, matched by role words.
- **Reschedules** update the time on the existing card. Several rounds show the next upcoming one, with the full timeline in the card.
- **An offer withdrawn later.** The card closes with that reason.
- **A rejection after the user moved the card.** It isn't moved; it shows a hint, "New email: looks like a rejection".
- **Emails forwarded by a friend** or in other languages are still extracted. Company and role stay as written.
- **Re-runs on the same email** make no duplicates, thanks to the unique `(user_id, email_id)`.

### Done when

- [ ] A new job email creates or updates a card within one sync.
- [ ] Each card shows company, role, status and the date or time from the email, with its source emails one click away.
- [ ] Status only moves forward, rejections close, and user moves stick.
- [ ] Drag and drop works with mouse, touch and keyboard.
- [ ] "Add to calendar" opens a correct event (zone checked).
- [ ] 10 saved job-alert samples never create cards (test).
- [ ] Loading, empty, scanning and error states, the move animation, and the offer burst (skipped under reduced motion).
- [ ] The 120-day backfill runs as a job with progress.

---

## 4. Money radar

**What the user gets:** every subscription and bill found in your email, a total for this month, and a warning a few days before a free trial turns into a charge.

**Design reference:** `scenes/Money.tsx`.

- A card "Subscriptions & bills" with a wallet tile in the Finance colours and a big total that counts up ("₹21,038 this month").
- Rows: Sunrise Homes (Rent, ₹18,000, Due Dec 9), City Power (Bill), Streamly (Subscription, Renews Dec 14), and a Pixelpro Studio free trial ("Trial ends Dec 10").
- Receipts fly from the inbox into their rows.
- A "Heads up" card slides in: "Free trial ends in 2 days. Pixelpro Studio will charge you ₹1,299 on Dec 10.", with "Cancel trial" and "Keep it".
- After the click: a green check, "Trial cancelled", "You saved ₹1,299", and the row price struck through with "Cancelled".

### The UI

**Placement.** `/dashboard/money`, with a sidebar item that uses `Wallet` in `text-cat-finance` and a dot when a warning is active.

**Layout (desktop):**

- **Left, the main card** (`max-w-[820px]`, `rounded-[32px] shadow-lift p-10`):
  - a `Wallet` tile in `bg-cat-finance-soft text-cat-finance-ink`;
  - "Subscriptions & bills";
  - the total (`text-[56px] font-extrabold tracking-[-0.05em] tabular-nums`) with "this month" in `text-muted-foreground`;
  - `Tabs` (All, Subscriptions, Bills, Trials);
  - the rows.
- **Right:** the alert cards, then an "Upcoming 14 days" list.

**Row** (`MoneyRow`):

- `flex items-center gap-4 px-4 py-3.5 rounded-2xl hover:bg-secondary/60`.
- A letter tile coloured from the merchant name, the name (`font-extrabold`) and the kind (`text-muted-foreground`).
- On the right, the amount (`font-extrabold tabular-nums`) and a note: `text-warn font-bold` for trials, muted for the rest.
- Clicking a row opens a side panel built like the chat's citation panel (spring from width 0 to 420). It holds:
  - "Found in 3 emails", each one opening its email;
  - the amount history;
  - the next date;
  - "Edit", "Not a subscription" and "Mark cancelled".

**Alert card** (`TrialAlert`):

- `Card` with `rounded-[28px] shadow-lift ring-[3px] ring-warn/60`.
- A `BellRing` tile in `bg-warn-soft text-warn`, `micro-label text-warn` "Heads up", the title (`text-[28px] font-extrabold tracking-[-0.04em]`), and "Pixelpro Studio will charge you **₹1,299** on Dec 10."
- Buttons: "Cancel trial" (ink, `X` icon) and "Keep it" (outline).

**How "Cancel trial" works, honestly.** Auto Mail can't cancel anything for you.

- The button opens the merchant's manage link, if one was found, in a new tab, with the domain shown next to the button.
- If there's no link, it offers "Write a cancellation email", a draft that goes through the undo log's approval.
- Then it asks "Did you cancel it?", with "Yes, mark cancelled" and "Not yet".
- Only after "Yes" does the card switch to success: `bg-success-soft`, a `Check` in a `bg-success` circle, "Trial cancelled", and "You saved ₹1,299" counting up. The row price gets `line-through text-faint` and the note "Cancelled" in `text-success`.

**States:**

- *Loading*: skeleton total and rows.
- *First scan*: "Looking for receipts and bills from the last 6 months… 80 of 240".
- *Empty*: "No subscriptions or bills found yet."
- *Partial*: "2 emails couldn't be read", with Retry.
- *Several currencies*: one total per currency.
- *First open*: a one-time explainer: "Auto Mail reads receipts and bills in your Finance folder to build this list. Nothing is paid or cancelled for you." It has an off switch.

**Motion:**

- Rows enter one by one (`x: -40` to 0, 0.06 s apart) while the total counts up from 0, using framer-motion `animate(0, total, { duration: 0.9, ease: glide })` into a motion value formatted with `Intl.NumberFormat('en-IN', { style: 'currency', currency })`.
- When a sync finds a new receipt, a small mail chip flies from the top right into its row (x/y keyframes along a curve). This only happens for new items, once.
- The alert slides in from `x: 120` with `{ damping: 14, stiffness: 170 }`. While it's open, the trial row has `bg-warn-soft ring-2 ring-warn/50`.
- The success swap uses `AnimatePresence mode="wait"`, and the check pops with `{ damping: 11, stiffness: 240 }`.

### How it works

**Which emails (code filter first):**

- The Finance and Notification folders, keeping only emails that match an amount pattern (`/(₹|rs\.?|inr|\$|usd|€|eur)\s?\d/i`) and a money word (`/(receipt|invoice|subscription|renew|trial|due|payment|billing|auto-?pay)/i`).
- The first-run backfill runs `messages.list` with `q: 'newer_than:6m (receipt OR invoice OR subscription OR renewal OR "free trial" OR "payment due" OR bill)'`, capped at 400 messages.

**AI extraction:**

```
Read this email and say if it is about money the reader pays regularly or must pay soon. Return JSON:
kind: "subscription", "bill", "rent", "free_trial", "one_time_purchase", "refund" or "not_money".
merchant: the company or person being paid, as written.
amount_text: the amount exactly as written (for example "₹1,299.00"), or null.
cadence: "weekly", "monthly", "yearly", or null if the email doesn't say.
charge_date_text: the date words for the next charge or the due date, as written, or null.
trial_end_text: for a free trial, the date words for when it ends or starts charging, as written, or null.
manage_url: a link to manage or cancel, copied exactly from the email, or null.
evidence: the exact sentence with the amount or the date.
Never work out dates or totals yourself. Use null for anything the email doesn't say.
EMAIL (received {date}, from {sender}):
Subject: {subject}
{text, up to 4,000 characters, long digit runs masked}
```

**Code does all the maths:**

- `amount_text` must appear in the email. Code strips the symbol and commas, handles both "1,299.00" and "1.299,00", and stores integer minor units (paise or cents), never floats.
- The currency comes from the symbol or code.
- Dates come from chrono-node, relative to the email date.
- For a subscription with a known cadence and no stated date, next charge = last charge + cadence (luxon).
- Monthly total = monthly + yearly ÷ 12 + weekly × 52 ÷ 12 + bills due this month, per currency.

**Merging (code):**

- One row per `(user, merchant_key, kind)`.
- A new receipt updates the last amount, `last_charged_at` and `next_charge_at`.
- If the amount changed, an alert says "Price went up from ₹499 to ₹649".
- A `one_time_purchase` only becomes a subscription if the same merchant and amount repeat in two different months.
- Only `https` manage links are kept.

**Alerts:**

- The 15-minute `tick` runs `money-alerts` once a day at 08:00 local time.
- It looks for trials ending within `trial_warning_days`, bills due within 2 days, and price increases.
- Each alert is a `money_alerts` row with a unique `dedupe_key` (item, kind, date), so it fires once.
- Alerts show on the page, as the sidebar dot, and in the morning brief. The email copy is off by default.

**Data:**

```ts
export const moneyItems = pgTable('money_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  merchant: text('merchant').notNull(),
  merchantKey: text('merchant_key').notNull(),
  kind: varchar('kind', { length: 20 }).notNull(),        // subscription | bill | rent | free_trial
  currency: varchar('currency', { length: 3 }).notNull(),
  amountMinor: integer('amount_minor'),                   // paise or cents, never floats
  cadence: varchar('cadence', { length: 10 }),            // weekly | monthly | yearly
  nextChargeAt: timestamp('next_charge_at', { withTimezone: true }),
  trialEndAt: timestamp('trial_end_at', { withTimezone: true }),
  lastChargedAt: timestamp('last_charged_at', { withTimezone: true }),
  manageUrl: text('manage_url'),
  status: varchar('status', { length: 20 }).notNull().default('active'), // active | cancelled | ended | ignored
  userEdited: boolean('user_edited').default(false).notNull(),          // later emails never overwrite user edits
  sourceEmailIds: text('source_email_ids').array().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({ onePerMerchant: unique().on(t.userId, t.merchantKey, t.kind) }));

export const moneyAlerts = pgTable('money_alerts', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  itemId: uuid('item_id').references(() => moneyItems.id, { onDelete: 'cascade' }).notNull(),
  kind: varchar('kind', { length: 20 }).notNull(),        // trial_ending | bill_due | price_up | charged_after_cancel
  dueAt: timestamp('due_at', { withTimezone: true }),
  dedupeKey: text('dedupe_key').notNull().unique(),
  outcome: varchar('outcome', { length: 20 }),            // cancelled | kept
  seenAt: timestamp('seen_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
```

**Routes:**

- `GET /api/money` (items, plus totals per currency)
- `GET /api/money/alerts`
- `POST /api/money/alerts/:id/outcome` (body `{ outcome: 'cancelled' | 'kept' }`)
- `PATCH /api/money/items/:id` (edit; sets `user_edited`)
- `POST /api/money/items/:id/ignore`
- `POST /api/money/items/merge` (two merchant spellings into one)
- `POST /api/money/scan` and `GET /api/money/scan/status`

**Gmail API and scopes:** read only, nothing new. A cancellation email is a send, so it goes through the undo log.

**Libraries:** chrono-node, luxon, zod; `Intl.NumberFormat` for money, so no money library; framer-motion for the count-up.

**Cost:** the filter drops most mail. Each candidate is about 1k input and 150 output tokens, so a normal month is around a cent per user.

**Privacy:** this is the most sensitive feature.

- Before any text goes to the model, runs of 9 or more digits (card, account and reference numbers) are replaced with `[number]`. Amounts are kept.
- Card and account numbers are never stored: only the merchant, amounts, dates, the link and email IDs.
- The feature can be switched off.

### Edge cases

- **One-off orders** don't become subscriptions unless they repeat monthly.
- **Refunds** lower nothing automatically. They're shown in the side panel.
- **Yearly plans** show "₹1,499/yr ≈ ₹125/mo" and count as 1/12 in the monthly total.
- **Tax.** Take the total charged, not the base price.
- **A trial with no end date.** Show "Trial, end date unknown" and send no alert.
- **App store receipts** (Google Play, Apple). The merchant is the app, not the store.
- **A bill paid after the reminder.** The payment confirmation marks that cycle as paid.
- **Merchant name spellings** ("Netflix", "NETFLIX.COM"). Normalise the key, and offer a merge.
- **Charged again after you cancelled.** Reactivate the row with a "Charged after you cancelled" alert.
- **Other number formats** ("1.299,00 €") are parsed by code.

### Done when

- [ ] The first scan finds the last 6 months with progress, and later syncs keep it current.
- [ ] Every amount and date shown traces to a source email, is parsed by code, and is stored in minor units.
- [ ] Monthly totals are right per currency (tests for weekly, monthly, yearly and mixed currencies).
- [ ] A trial warning appears once, N days before, on the page, as the sidebar dot and in the brief.
- [ ] "Cancel trial" never claims success until the user confirms, and "You saved" uses the real amount.
- [ ] Edit, ignore and merge work, and later emails never overwrite user edits.
- [ ] Long digit runs are masked before every AI call (test).
- [ ] Every state and animation is built, with reduced motion respected.

---

## 5. One-swipe cleanup

**What the user gets:** a list of the newsletters you never open, and one swipe that clears them out of your inbox and unsubscribes where it safely can, with Undo.

**Design reference:** `scenes/Clean.tsx`.

- Eight tiles, each with a pink newsletter avatar, the name, "Newsletter", and "Opened 0 of 48" with the 0 in red.
- A wide pill slider: "Swipe to clear 8 newsletters", with a dark round knob and an arrow. Dragging fills the track with primary-soft.
- The tiles fly off to the right, rightmost column first, with blur and a little rotation.
- The slider turns green ("8 newsletters cleared", with a check), and a big "−1,284 emails every month, never read." takes the tiles' place.

### The UI

**Placement.** `/dashboard/cleanup`, with a sidebar item that uses `MailX` in `text-cat-newsletter`. The Newsletter folder header also gets a nudge: "8 newsletters you never open · Clean up".

**Layout:**

- A header "Newsletters you never read", with "Based on the last 90 days" in `text-muted-foreground`.
- `Tabs`: Never opened, Rarely opened, All.
- The tiles in `grid grid-cols-2 lg:grid-cols-4 gap-6`.
- The slider centred below at `max-w-[900px]`.
- Above the slider, one honest line in `text-[13px] text-muted-foreground`: "Moves 214 emails out of your inbox and unsubscribes from 6. You can undo the move; unsubscribing can't be undone."

**Tile** (`NewsletterTile`):

- `Card` with `rounded-[26px] shadow-soft p-6 h-[180px] flex flex-col justify-between`.
- An `Avatar` in the newsletter colour (give `Avatar` an optional `className` background, or wrap it in `bg-cat-newsletter`), the name, and "Newsletter" muted.
- "Opened **0** of 48", with the number in `text-destructive text-[22px] font-extrabold`.
- A small badge for what will happen: "One-click unsubscribe", "Unsubscribe by email", "Link only", or "Archive only".
- Tiles are selected by default; tapping toggles one (`role="checkbox"`, `aria-checked`). An unselected tile is `opacity-50 scale-[0.97]`. Unchecking a tile also means "keep": it isn't suggested again for 90 days.

**Slider** (`components/ui/swipe-to-confirm.tsx`):

- The track is `relative h-[72px] rounded-full bg-card shadow-lift overflow-hidden`.
- The fill is `absolute inset-y-0 left-0 bg-primary-soft`.
- The label is centred, `text-[17px] font-extrabold text-ink-2`, with `MailX`.
- The knob is `size-[60px] rounded-full bg-foreground text-background grid place-items-center` with `ArrowRight`.
- Done state: the track is `bg-success-soft`, the knob `bg-success` with `Check`, and the label "8 newsletters cleared" in `text-success`.

**Result.** Where the tiles were: "−1,284" in `text-primary text-[96px] font-extrabold tracking-[-0.055em] tabular-nums`, then "emails", then "every month, never read." in `text-muted-foreground`. Below: "Undo" (outline, `RotateCcw`) and "See activity" (ghost).

**States:**

- *Loading*: 8 skeleton tiles.
- *First run*: "Checking 600 emails for newsletters…", while headers are backfilled.
- *Empty*: "You open everything you subscribe to. Nice."
- *Partial*: "Cleared 7 of 8. Couldn't unsubscribe from Promo Club", with an "Open their page" link.
- *Error*: a toast, and the knob springs back.

**Motion:**

- **The knob** is a `motion.div` with `drag="x"`, `dragConstraints={{ left: 0, right: max }}`, `dragElastic={0.05}` and `dragMomentum={false}`, driven by `const x = useMotionValue(0)`.
  - The fill width is `useTransform(x, [0, max], [knob, trackWidth])`, and the label opacity is `useTransform(x, [0, max * 0.6], [1, 0.3])`.
  - On drag end: if `x > max * 0.85`, animate to `max` and commit; otherwise `animate(x, 0, { type: 'spring', damping: 20, stiffness: 300 })` so it springs back.
  - Passing the threshold gives the knob a small scale bump (`useMotionValueEvent`) and calls `navigator.vibrate?.(10)` on phones.
- **Tiles leave** through `AnimatePresence` with `exit={{ x: 1300, y: -60, rotate: 14, opacity: 0, filter: 'blur(10px)' }}`. Each tile's delay is `(3 - col) * 0.1 + row * 0.07`, so the rightmost column goes first, as in the scene, with an ease-in.
- **Tiles enter** with a 0.05 s stagger, from `y: 40, scale: 0.9`.
- **The result** springs in from `scale: 0.85` with `{ damping: 15, stiffness: 170 }`, and the number counts to its value over 0.7 s.
- **Accessibility:** the knob is a real `button` with `aria-label="Clear 8 newsletters"`. Enter, Space or the arrow keys complete it. Under reduced motion it's replaced by a plain "Clear 8 newsletters" button and a fade.

### How it works

**No AI at all.** It's all counting, so it costs nothing and is easy to explain.

**Newsletter detection (code).** A sender is a newsletter if its mail has a `List-Unsubscribe` or `List-Id` header, or Gmail's `CATEGORY_PROMOTIONS` label, or our Newsletter folder. The headers come from Step 0.2. Older mail is backfilled with `messages.get` (`format: 'metadata'`, `metadataHeaders: ['From', 'List-Unsubscribe', 'List-Unsubscribe-Post', 'List-Id']`) for the last 90 days. That call returns no body, so it's cheap.

**"Never read" (code):**

- Group by sender address over 90 days: `sent` is the count, `unread` is the count still carrying `UNREAD`, and opened = sent − unread.
- "Never opened" means opened = 0 and sent ≥ 3. "Rarely opened" means under 10% opened with sent ≥ 10.
- This needs fresh labels: sync must apply `labelsRemoved` (Step 0.2). Opening a thread in Auto Mail should also mark it read in Gmail (`messages.modify` removing `UNREAD`), or reading in Auto Mail wouldn't count.
- Never suggest senders the user has replied to, or anything in the Finance, Job or Notification folders, or on the promise, job or money lists.

**Monthly saving:** `sent ÷ 3` per sender (90 days is about 3 months), added up.

**Clearing** (one undo-log action per swipe):

1. **Archive.** `users.messages.batchModify` with `removeLabelIds: ['INBOX']` and `addLabelIds: [<"Auto Mail/Cleaned" id>]`, where the label is made once with `labels.create`. Each call takes up to 1,000 IDs and costs 50 quota units. Archive, not trash: it's fully reversible and the mail stays searchable.
2. **Unsubscribe,** using the best safe method per sender:
   - `List-Unsubscribe-Post: List-Unsubscribe=One-Click` with an https URL: the server sends `POST` with the body `List-Unsubscribe=One-Click` (RFC 8058), with a 10-second timeout and no cookies.
   - A `mailto:` address: send the unsubscribe email through Gmail. It's a send, approved by the swipe, and the line above the slider says so.
   - Only a web link: don't fetch it from the server, because it may need a click on the page and fetching could confirm the address. Show "Open unsubscribe page" instead.
3. **Future mail (v2).** A Gmail filter that skips the inbox for that sender needs a new scope, `gmail.settings.basic`. Ask for it only when the user turns this on, using incremental authorization (`include_granted_scopes: true`), because every extra scope adds to Google's verification work.

**Undo:** add `INBOX` back and remove the Cleaned label for the exact message IDs stored in the action. Unsubscribes have no inverse, and the UI says so before the swipe.

**Data:** a `newsletter_senders` table, recomputed after each sync, with:

- `user_id`, `sender_email`, `sender_name`;
- `list_id`, `sent_90d`, `unread_90d`, `last_at`;
- `unsubscribe_method` (`one_click | mailto | link | none`) and `unsubscribe_target`;
- `status` (`active | cleared | kept`), `kept_until` and `cleared_action_id`.

**Routes:**

- `GET /api/cleanup/candidates?tab=never|rarely|all`
- `POST /api/cleanup/clear` (body `{ senderEmails }`, with an idempotency key; returns `{ actionId, moved, unsubscribed, failed }`)
- `POST /api/cleanup/keep`
- Undo goes through `POST /api/actions/:id/undo` (feature 6).

**Jobs:** `cleanup-stats` after each sync (code only), and `cleanup-run` for a swipe: `batchModify` in chunks of 1,000, with unsubscribe calls 3 at a time.

**Gmail API and scopes:** `gmail.modify` already covers `batchModify`, `labels.create`, `messages.modify` and send. `gmail.settings.basic` is needed only for the v2 filters.

**Libraries:** pg-boss on the backend; framer-motion (`drag`, `useMotionValue`, `useTransform`, `animate`) on the frontend.

**Cost:** no AI, so $0. Gmail quota is 50 units per 1,000 messages moved.

**Privacy:** a one-click unsubscribe tells the sender your address is real, so it only ever happens after a swipe, never automatically.

### Edge cases

- **Transactional senders** with `List-Unsubscribe` (banks, order updates, one-time codes) are excluded through the folder rules.
- **One company sending from several addresses.** Group by `List-Id`, and show "3 addresses" on the tile.
- **A newsletter read on another device.** Gmail's `UNREAD` label covers that, as long as label changes sync.
- **A sender with 10,000 messages.** Chunk the work and show progress.
- **A batch call that fails.** Retry that chunk one message at a time and report IDs Gmail says are gone.
- **An unsubscribe that fails or times out.** Mark it failed and show the link.
- **Undo after 40 days.** It still works, because labels don't expire (unlike trash).
- **A double swipe or double tap** is covered by the idempotency key.

### Done when

- [ ] Candidates come from headers and `UNREAD` labels over 90 days, with zero AI calls.
- [ ] Reading or archiving in Gmail shows up in the counts after a sync.
- [ ] The swipe works with mouse, touch and keyboard, springs back below the threshold, and has a plain button under reduced motion.
- [ ] Clearing archives (never deletes), adds the "Auto Mail/Cleaned" label, and unsubscribes with the safest method per sender.
- [ ] One Undo puts every moved email back, and the UI says up front that unsubscribing can't be undone.
- [ ] The result number matches the stored counts, and partial failures are listed.
- [ ] Bank, job and promise mail is never suggested.

---

## 6. Undo log

**What the user gets:** nothing is sent or deleted without you. Anything Auto Mail wants to send waits for your OK, and every change it makes is listed with an Undo button.

**Design reference:** `scenes/Trust.tsx`.

- A green shield tile, then the headline "Nothing is sent or deleted without you." with "without you." in green.
- Two counters: "Sent without you 0" and "Deleted without you 0".
- An "Activity · Today" card:
  - a blue-bordered "Reply to Maya is ready · Waiting for your OK" card with "Approve & send" and "Edit";
  - an "Every step" list ("Sorted 214 new emails 9:02 AM", "Moved 37 newsletters", "Archived 12 old alerts"), each with Undo.
- Clicking Undo turns a row green: "12 alerts restored · Just now", with a check.

### The rules

These rules are the feature. The UI just shows them.

1. **One door.** Every write to Gmail goes through `actionService` (`backend/src/services/action.service.ts`). That covers `messages.send`, `drafts.send`, `messages.trash`, `messages.modify` and `messages.batchModify`. A check script, `backend/scripts/check-actions.ts`, searches `src/` and fails if any of those calls appear anywhere else.
2. **Record first, then act.** The action row and its inverse are saved before the Gmail call. Then the row is marked done or failed.
3. **Sends need approval.** Auto Mail can only propose a send, and a user's click approves it. An approved send waits 10 seconds so it can be cancelled. After that the row says "Sent · can't be undone", because Gmail has no unsend.
4. **No permanent deletes.** "Delete" means `messages.trash`, undone with `messages.untrash` within 30 days (Gmail empties trash after 30 days). `messages.delete` and `batchDelete` are never used, and the `gmail.modify` scope can't call them anyway.
5. **Every row can be undone, or says why not.**

The log also covers changes in our own database: folder sorting ("Sorted 214 new emails" can be undone back to the previous folders), job card moves, promise done and dismiss, and money edits.

### The UI

**Placement:**

- `/dashboard/activity`, with a sidebar item (`History`) that shows a dot when something waits for approval.
- The Inbox header shows a "1 waiting for your OK" pill.
- Every action anywhere in the app ends with a sonner toast that has an Undo button: `toast('Moved 37 newsletters', { action: { label: 'Undo', onClick } })`.

**Layout:**

- **Left, the promise block:**
  - a `ShieldCheck` tile in `bg-success-soft text-success`;
  - the headline (`text-[40px] font-extrabold tracking-[-0.04em]`) with "without you." in `text-success`;
  - two counter cards (`rounded-2xl bg-card shadow-card px-6 py-4`): `Send` or `Trash2` icon, the label, and a big `0` in `text-success`.
  - The counters come from a real query: actions of kind send or trash, with origin `automail`, no `approved_at` and status `done`. That number must always be 0, and a test checks it.
- **Right, the Activity card** (`rounded-[28px] shadow-lift p-8`):
  - "Activity" and `Tabs` for Today, Yesterday and This week;
  - the waiting cards (`rounded-2xl border-2 border-primary bg-primary-soft p-5`): `Avatar`, "Reply to Maya is ready", "Waiting for your OK" in `text-primary-ink`, and "Approve & send" (ink, `Check`), "Edit" (outline) and "Discard" (ghost);
  - `micro-label` "Every step";
  - the rows (`h-[76px] rounded-2xl bg-secondary px-5 flex items-center gap-4`): an icon tile by kind (`Tags`, `Archive`, `Send`, `Trash2`, `MailX`, `PenLine`), the summary (`font-extrabold`), the time (`text-muted-foreground tabular-nums`), and either Undo (outline, `RotateCcw`) or a muted note ("Sent · can't be undone", "Undo expired").
- Clicking a row expands it (`layout`) to show the affected emails (the first 5, then "and 32 more"), who started it (You or Auto Mail), and the exact change ("Removed label INBOX, added Auto Mail/Cleaned").

**States:**

- *Loading*: skeleton rows.
- *Empty*: "Nothing yet today. Every change Auto Mail makes will show up here."
- *Undo in progress*: a spinner on the button and the row at `opacity-70`.
- *Undo done*: the success row.
- *Partly undone*: "Restored 10 of 12. 2 were deleted in Gmail."
- *Undo failed*: `bg-danger-soft`, "Couldn't undo: Gmail said …", and Retry.
- *Expired*: the undo window has passed.

**Motion:**

- Rows rise in with a 0.08 s stagger (`y: 26` to 0), like the scene's `rise`.
- **Undo:** `AnimatePresence mode="wait"` swaps the tile icon from the action icon to `RotateCcw`, then to `Check`. The row background animates from `var(--secondary)` to `var(--success-soft)`, and the text slides to "12 alerts restored" and "Just now".
- The counters pop from `scale: 1.8` to 1 with `spring.pop`, as in the scene.
- A new waiting card pulses its ring once.
- **"Approve & send"** turns into a pill ("Sending in 9… Undo") with `CircularProgress` from `components/ui/circular-progress.tsx` as the countdown ring. It then folds into a normal row, "Sent reply to Maya".

### How it works

**Data:**

```ts
export const actions = pgTable('actions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  batchId: uuid('batch_id'),                                  // one user gesture
  kind: varchar('kind', { length: 30 }).notNull(),            // archive | label | trash | send_reply | send_email | unsubscribe | recategorize | job_move | money_edit | promise_status
  origin: varchar('origin', { length: 10 }).notNull(),        // user | automail
  status: varchar('status', { length: 20 }).notNull(),        // proposed | scheduled | running | done | failed | undone | undo_failed | cancelled | expired
  summary: text('summary').notNull(),                         // "Moved 37 newsletters"
  messageIds: text('message_ids').array(),
  payload: jsonb('payload').notNull(),                        // exactly what to do
  inverse: jsonb('inverse'),                                  // exactly how to undo it; null = can't be undone
  result: jsonb('result'),                                    // per-ID outcome, Gmail ID of a sent message
  approvedAt: timestamp('approved_at', { withTimezone: true }),
  runAt: timestamp('run_at', { withTimezone: true }),         // the 10-second send delay
  doneAt: timestamp('done_at', { withTimezone: true }),
  undoneAt: timestamp('undone_at', { withTimezone: true }),
  undoUntil: timestamp('undo_until', { withTimezone: true }),
  error: text('error'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
```

**`actionService`:**

- `propose(userId, spec)` for anything Auto Mail suggests that needs approval, like follow-ups;
- `run(userId, spec)` for actions the user starts, like the cleanup swipe, which are still recorded;
- `approve(id)`, `cancel(id)` (during the delay) and `undo(id)`.

Each kind has a small handler in `backend/src/services/actions/<kind>.ts` with `do`, `inverseOf` and `undo`.

**Gmail calls by kind:**

| Kind | Do | Undo |
| --- | --- | --- |
| archive | `batchModify` remove `INBOX` | `batchModify` add `INBOX` to the same IDs |
| label | `batchModify` add a label | remove it |
| trash | `messages.trash` per ID | `messages.untrash`, until `undo_until` (30 days) |
| send_reply / send_email | `drafts.send` (or `messages.send`) at `run_at` | none; "Sent · can't be undone" |
| unsubscribe | one-click POST or `mailto` send | none |
| recategorize, job_move, money_edit, promise_status | database update | restore the old values kept in `inverse` |

**Safe undo.** Undo only reverts what we changed. Before undoing an archive, it reads the current labels (`messages.get` with `format: 'minimal'`, in batches). Messages now in Trash or gone (404) are skipped and reported. If the same messages were changed by a newer action, it asks first: "These emails changed since. Undo anyway?"

**Send delay:**

- `approve` moves the action to `scheduled` with `run_at = now() + 10 s` and queues a pg-boss job with `startAfter: 10`.
- `cancel` inside that window marks it `cancelled`, and the worker re-reads the status before sending.
- The delay lives in Postgres, so a server restart doesn't lose or double-send it.
- Approve is idempotent: `UPDATE … WHERE status = 'proposed'` inside a transaction, so two tabs can't send twice.

**Drafts.** A proposed send also creates a Gmail draft (`users.drafts.create`), so the user can see and edit it in Gmail too. Approving calls `drafts.send`, and discarding calls `drafts.delete` on a draft we created, never on a message.

**Routes:**

- `GET /api/actions?range=today|yesterday|week`
- `GET /api/actions/pending`
- `GET /api/actions/counters`
- `POST /api/actions/:id/approve` (an optional edited `body`)
- `POST /api/actions/:id/cancel`
- `POST /api/actions/:id/undo`

**Jobs:**

- `action-run` runs approved and scheduled actions. Every Gmail call is wrapped in `withGmailRetry`; permanent errors stop the action and are saved on the row.
- `action-expire` runs daily: trash undos expire after 30 days, and proposed sends expire after 7 days, when their drafts are deleted.

**Libraries:** pg-boss on the backend; sonner (toasts with Undo) and framer-motion on the frontend.

**Cost:** no AI. Gmail quota is 50 units per `batchModify` and 100 per send.

**Privacy:** the log stores message IDs and short summaries, not bodies, and is deleted with the user. It's also the user's audit trail for "what did Auto Mail do to my inbox?".

### Edge cases

- **The user changed the same emails in Gmail.** Only our own change is reverted, and the rest is reported.
- **Two actions on the same messages.** Undoing the older one asks first.
- **A batch that partly failed.** Results are recorded per ID, and the row says "10 of 12".
- **The token is revoked between approval and send.** The action fails, the draft stays in Gmail, and a toast offers reconnecting.
- **A server restart during the 10-second window.** The job is in Postgres, so it's not lost.
- **Very large batches.** Chunks of 1,000, with progress.
- **Clock differences between machines.** Use the database's `now()`.
- **Approving from two tabs at once.** The status check inside the transaction stops a double send.

### Done when

- [ ] Every Gmail write in the codebase goes through `actionService`, and `check-actions.ts` fails otherwise.
- [ ] No code path can send without an approved action (a test tries and fails).
- [ ] There is no `messages.delete` or `batchDelete` anywhere; delete means trash, with a 30-day undo.
- [ ] "Approve & send" has a working 10-second undo that survives a restart.
- [ ] Archive, label, trash, recategorize, job, money and promise changes all undo correctly, including partial cases.
- [ ] The Activity page has the waiting cards, the every-step list, counters from real queries, every state, and the undo animation.
- [ ] Every action in the app ends with a toast that has Undo.

---

## Suggested build order

1. **Step 0: foundation.** Job queue, sync fixes (history paging, label changes, extra headers), the folder-sorting fix, the JSON helper with zod and budgets, user settings, and the frontend scaffolding. Everything else needs it.
2. **Undo log (6).** It's the one door for every Gmail write, so it comes before anything that writes.
3. **One-swipe cleanup (5).** No AI, quick to ship, and it tests the undo log end to end with archive, labels and undo.
4. **Job board (3).** The first AI extraction pipeline, on a narrow slice of mail that is easy to check by eye.
5. **Money radar (4).** The same extraction pattern, plus the first scheduled alerts and the strictest privacy rules.
6. **Promise keeper (2).** The hardest AI work (both directions, due dates, resolution), and its sends need the approvals from step 2.
7. **Morning brief (1).** Last, because it's built from what the others find. Ship it with the browser voice first, then add Gemini TTS.

As a rough guide for one person: about a week for the foundation, 3 to 6 days per feature, and 2 more days for the brief's TTS.

After each feature ships, update the README's Key Features, `Architecture.md`, and the "What I'd do next" answers in `INTERVIEW.md`. When all six are built, delete this file and the Roadmap line in `README.md`.
