# AutoMail: the landing page and /demo, a build guide

This is the full plan for rebuilding AutoMail's landing page from scratch and upgrading its `/demo` page. Any developer or AI agent should be able to build it from this file alone. Both pages live **inside this app** (`frontend/`), in the same Next.js project and deploy.

The bar is high: a landing page that looks like a top product studio designed it, not a template. Every section has a live, animated piece of the product instead of a screenshot. The current landing (`frontend/src/app/page.tsx`) is replaced completely. Keep its route and anything other pages link to.

## 1. What's already here

- **Stack:**
  - Next 16 in `frontend/`, with Tailwind v4 (CSS-first `@theme`, no config file);
  - shadcn components on Base UI in `frontend/src/components/ui/`;
  - **framer-motion**;
  - Inter through `next/font`;
  - dark mode as a `.dark` class from the Zustand store (`store/useAppStore.ts`). Light is the default.
- **Design tokens** are all in `frontend/src/app/globals.css`, from the restyle that matched the pitch video. Use only these; never hard-code a colour.
  - Colours: the video's palette (soft page, white cards, ink, one accent) and **six category colours** (one per AI folder). `utils/category.ts` has `getCategoryStyle()`.
  - Shadows `card`, `soft` and `lift`, on a 12px radius scale.
  - Animations `rise`, `pop`, `slide-in` and `dot`.
  - Helper classes:
    - `micro-label`: small uppercase labels;
    - `press`: a springy press;
    - `canvas-glow`: the video's soft background lights;
    - `dot-grid`: a faint dot pattern.
  - `Button` has ink black as the main style and a blue `primary` variant. There's also `Badge` (pill tones) and `components/ui/avatar.tsx` (coloured initial circles).
- **Videos:**
  - **Keep the existing `frontend/public/demo_video.mp4`.** Don't delete or replace it: it's the product walkthrough.
  - The new investor pitch film is already in the repo:
    - `frontend/public/media/automail-film.mp4` (about 15 MB, web-ready, 1920×1080, about 74 s);
    - `frontend/public/media/automail-film-poster.jpg`.
- **Real product today:**
  - Gmail sync (OAuth);
  - every email sorted into AI folders (categories);
  - thread summaries;
  - **Ask**: questions answered from your own email, with the exact source email cited;
  - an AI reply copilot (compose).

  Pages: dashboard (inbox and thread view), chat or ask, compose, login, contact, privacy, terms, demo. See `INTERVIEW.md` for what is real.
- **New features to showcase.** They aren't built yet, but the owner wants them on the landing page; see `FEATURES-TO-BUILD.md`:
  - Morning brief;
  - Promise keeper;
  - Job board;
  - Money radar;
  - One-swipe cleanup;
  - Undo log (trust).

## 2. Look and feel

- **Light, calm and precise, like a premium productivity tool:**
  - the `canvas-glow` background with the faint `dot-grid`;
  - white floating cards with `soft` and `lift` shadows;
  - ink-black type;
  - the accent only for the one thing that matters in each moment;
  - the category colours only as small chips and dots.
- **No dark canvases, no violet or neon glows, no gradient text soup.** The owner dislikes that look.
- **Type:**
  - Headlines: Inter 800, tracking −0.045em, line-height 1.02–1.05, very large (`text-5xl` on phone, up to `text-7xl` or `text-8xl` on desktop), with `text-balance`.
  - Eyebrows: the `micro-label` style, in the accent.
  - Body: 17–19px, muted ink.
- **Rhythm:**
  - sections `py-24 md:py-32`;
  - `max-w-6xl`;
  - one idea per section;
  - alternate the layouts (centred, split left, split right, full-bleed band).
- **Copy voice:** plain, short and punchy, the film's voice (lines below). Never invent stats, user counts, company logos or testimonials.

## 3. Motion rules

- **framer-motion everywhere:**
  - `whileInView` with `viewport={{ once: true, margin: "-80px" }}`;
  - entrances rise 16–24px and fade in over 0.5–0.7 s, ease `[0.22, 1, 0.36, 1]`;
  - children stagger 0.06–0.08 s.
- **Springs** for anything physical (rows sliding into folders, chips popping, cards landing): `type: "spring", stiffness: 380–500, damping: 28–34`.
- **Looping mockups:**
  - each one plays a short loop only while it's on screen (`useInView`);
  - pause it off screen;
  - restart it from the beginning each time it returns.
- **Hover and press:** on hover, cards lift 2–4px and their shadow grows. On press, scale to 0.97 (`press`).
- **Reduced motion:** respect `prefers-reduced-motion` by showing the final state with no loops.
- **No layout shift:** every mockup has a fixed aspect box. Media is lazy; the video uses `preload="metadata"` and the poster.

## 4. Shared building blocks

Put these in `frontend/src/components/landing/`.

| Component | What it is |
|---|---|
| `Reveal` | Rise-and-fade wrapper on scroll, with optional delay and stagger |
| `SectionHead` | Eyebrow, headline (one word in the accent) and a sub-line |
| `AppWindow` | A desktop app frame: rounded 20px, a slim top bar with three dots and a title, a `lift` shadow and a thin ring. Holds a live inbox UI |
| `InboxRow` | Sender avatar (initials), sender, subject, snippet, time, and a category chip with its colour dot. Built like the app's real inbox rows |
| `FolderChip` | A category pill with a count that ticks up with a spring |
| `SourceCard` | A cited email: a numbered badge, the sender, the subject and a highlighted quote line |
| `Typewriter` | Text typed letter by letter on cue, with a blinking caret |
| `FloatingChip` | A small white pill (icon and text) drifting slowly (y ±6px over 6–8 s) with mouse parallax |
| `Marquee` | An infinite strip, paused on hover, edges faded with a mask |
| `VideoPlayer` | A custom player:<br>• a big round play button over the poster;<br>• a slim control bar (play/pause, seek, time, mute, full screen);<br>• a rounded 24–28px frame with a `lift` shadow and a thin ring;<br>• a soft blurred halo behind |
| `Faq` | An accordion: the chevron rotates and the height animates |
| `SiteHeader` | Sticky; transparent at the top, frosted white with a hairline border after 12px of scroll |

## 5. The landing page, section by section

Route `/`, public.

1. **Header.**
   - Left: the logo.
   - Middle: Features · How it works · Film · FAQ (smooth-scroll anchors).
   - Right: "Watch the film" (links to `/demo`) and "Connect Gmail", an ink pill that goes to login. If signed in, it goes to the dashboard.
   - Mobile: a menu that opens a frosted sheet.

2. **Hero.**
   - Eyebrow: "EMAIL, DONE".
   - Headline: "Your inbox, **done** in five minutes a day."
   - Sub: "Other email apps summarize your inbox. AutoMail gets it done: sorted, answered and followed up."
   - CTAs: "Connect Gmail" (ink) and "Watch the 74-second film" (outline, play icon).
   - Below or right: the **live hero `AppWindow`**, playing this loop:
     1. a messy inbox of about 12 unread rows;
     2. the rows fly into the left sidebar folders one by one (Work, Personal, Finance, Jobs, Newsletters, Promotions), each folder chip's count ticking up;
     3. the inbox ends clean with "Inbox zero ✓";
     4. a **Morning brief** card slides in on top with 3 bullet lines and a small "▶ Listen · 1:00" pill.
   - Around it, three `FloatingChip`s:
     - "Follow-up drafted for Priya";
     - "Free trial ends tomorrow · ₹499";
     - "Interview: Thu 11:00".

3. **The problem: a band with big type.**
   - Headline: "Email is a second job. **Nobody signed up for it.**"
   - Three cards drop in one after another, stacked like notifications and slightly rotated:
     - "Replies you forgot";
     - "Interview mails you missed";
     - "Free trials that quietly charge you".

4. **Marquee.** Two rows of capability pills moving in opposite directions:
   - Gmail sync;
   - AI folders;
   - Thread summaries;
   - Ask your inbox;
   - Reply copilot;
   - Morning brief;
   - Promise keeper;
   - Job board;
   - Money radar;
   - One-swipe cleanup;
   - Undo anything.

5. **What it does today: a bento grid of 5 tiles**, each tile a live mini demo:
   - **Sorted automatically:** "Connect Gmail once. Every email is sorted into the right folder." A row picks up its category chip, then slides into its folder.
   - **Thread summaries:** a long thread collapses into a 2-line summary card (the typewriter).
   - **Ask your inbox:** "when is my interview?" types into the ask box, the answer types back, then a `SourceCard` slides up with the exact email and the line highlighted. This is the hero tile, so make it the wide one.
   - **Reply copilot:** a reply draft writes itself; tone chips (Friendly / Short / Formal) switch it live.
   - **Private by design:** a lock card ("You approve every send. Nothing leaves without you.").

6. **The smart parts: a sticky scroll story (the centrepiece).**
   - Layout:
     - On desktop, the left column scrolls through 6 feature blocks, and the right column holds one sticky `AppWindow` whose content **morphs** to the active feature (`AnimatePresence`, crossfade plus a 12px slide).
     - Each block has an icon chip, a title, two lines of copy from the film, and a small "how it works" line.
     - A progress rail fills as you scroll. The active block is at full opacity and the rest at 35%.
     - On mobile, the blocks stack, each with its own window.

   | Feature | Copy | What the window shows |
   |---|---|---|
   | Morning brief | "Every morning, a one-minute brief of what matters today. Read it, or listen on the way." | A brief card: 3–4 lines appear in turn. A play pill starts a waveform and the line being read highlights |
   | Promise keeper | "AutoMail remembers every promise. Who owes you a reply, and what you owe them. The follow-up is already written." | Two columns, "They owe you" and "You owe them", with avatar rows and due dates. Clicking one opens a drafted follow-up that types itself, then "Send" pulses |
   | Job board | "Job hunting? Every application lands on one board. Applied, interview, offer." | A 3-column kanban. Company cards slide from Applied to Interview to Offer with springs. The offer card gets a small confetti burst (seeded, no `Math.random`) |
   | Money radar | "It finds every subscription and bill, and warns you before a free trial charges you." | A list of subscriptions with logos as initials, amounts and renewal dates. A monthly total counts up. A red "Trial ends tomorrow" alert slides in with "Cancel" and "Keep" buttons |
   | One-swipe cleanup | "One swipe clears out the newsletters you never read." | A stack of newsletter rows, each with an "opened 0 of 12" tag. A swipe gesture (the cursor drags) sends them all off to the right in a cascade, and a "Cleared 38 newsletters · Undo" toast appears |
   | Undo anything | "Nothing is sent or deleted without you. Every step is shown, and you can undo it." | An activity log with timestamped rows (Sorted 12 emails · Drafted 2 replies · Archived 38 newsletters), each with an Undo button. Clicking Undo reverses a row with a rewind animation |

7. **How it works:** 3 steps joined by a dashed line that draws on scroll (`pathLength`).
   1. "Connect Gmail" (secure Google sign-in).
   2. "AutoMail reads and sorts", with a small note on the categories and the embeddings for Ask.
   3. "You approve, it gets done."

   Each step is a white card with a number badge and a mini illustration.

8. **The film.**
   - Eyebrow: "SEE IT IN 74 SECONDS".
   - Headline: "Your inbox, done."
   - Below it, the `VideoPlayer` with `/media/automail-film.mp4` and its poster, in a halo frame that scales from 0.94 to 1 as it scrolls in.
   - Under it, a quiet link: "Prefer a product walkthrough? Watch the demo →" goes to `/demo#walkthrough`.

9. **Trust and privacy.** A row of 3 cards. Keep every claim true to the code and the privacy page.
   - "Google sign-in, read access you control";
   - "Nothing sent without your OK";
   - "Delete your data anytime".

10. **FAQ.** 6–8 real questions, for example:
    - Is my email safe?
    - Which providers? (Gmail today.)
    - Does it send anything by itself?
    - What does the AI see?
    - How much does it cost?
    - Can I disconnect?

11. **Final CTA band.** A big white card on the canvas:
    - Headline: "AutoMail. **Your inbox, done in five minutes a day.**"
    - Buttons: "Connect Gmail" and "Watch the film".
    - Category chips orbit slowly around it.

12. **Footer:**
    - the logo and a one-line tagline;
    - links to Features, Film, Demo, Contact, Privacy and Terms;
    - © with the year.

## 6. /demo (public, upgrade the existing page)

This is the link to share.

- **The pitch film comes first.** On load it must be centred on the screen and fully visible with no scrolling, at 1366×768, 1440×900, 1920×1080 and on phones.
- **Layout:**
  - a `min-h-[100svh]` flex column, centred, with the header on top;
  - above the video, only a small eyebrow ("AUTOMAIL IN 74 SECONDS") and at most a one-line title.
- **Video size** comes from the viewport. For example, `width: min(100%, calc((100svh - 200px) * 16 / 9))`, with the 200px tuned to the real header and title height.
- **Below the fold** (by scrolling), an `id="walkthrough"` section:
  - eyebrow "PRODUCT WALKTHROUGH";
  - **the existing `/demo_video.mp4`** in the same `VideoPlayer`;
  - "Connect Gmail" and "See the features" buttons.
- **Keep the existing video file and anything the current demo page does that still matters.** Restyle the page; don't drop the walkthrough.
- **Metadata:** title, description, and an Open Graph image from the poster.

## 7. Routing (don't break the app)

- `/` stays the public landing. Check `frontend/src/app/page.tsx` and the auth flow (login page, `GoogleCallback`, the dashboard redirect for signed-in users) and keep every link and redirect working.
- `/demo` is public and never redirects.
- "Connect Gmail" goes to the existing login and OAuth start. If the user is already signed in, it goes to `/dashboard`.

## 8. Done when

- Every section above is built, and each live mockup animates while it's in view and pauses off screen.
- It works at 375px, 768px, 1366px and 1920px, in light and dark mode, with reduced motion on and off.
- `/demo` shows the whole pitch film centred, with no scrolling, at the sizes in §6. The walkthrough video is below it.
- Lighthouse performance is 90+ on desktop, with no layout shift.
- `npm run lint` and `npm run build` pass in `frontend/`. When editing class names, never use `sed` or regex replacements that contain `&`: that broke a Tailwind class in another project and failed its deploy.
