'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronRight,
  FileText,
  Inbox,
  Mail,
  MessageSquareText,
  Moon,
  PenLine,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Tags,
} from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import styles from './ThreadwiseLanding.module.css';

type Folder = 'All mail' | 'Work' | 'Receipts' | 'Newsletters';

type SampleMessage = {
  id: string;
  sender: string;
  initials: string;
  subject: string;
  excerpt: string;
  category: Exclude<Folder, 'All mail'>;
  time: string;
  avatar: string;
  summary: string;
  sourceCount: number;
};

const folders: { name: Folder; count: string }[] = [
  { name: 'All mail', count: '04' },
  { name: 'Work', count: '02' },
  { name: 'Receipts', count: '01' },
  { name: 'Newsletters', count: '01' },
];

const sampleMessages: SampleMessage[] = [
  {
    id: 'launch',
    sender: 'Maya Chen',
    initials: 'MC',
    subject: 'Re: Launch plan — final dates',
    excerpt: 'Friday works. I’ll send the updated brief.',
    category: 'Work',
    time: '9:42',
    avatar: 'bg-[#bc5940]/10 text-[#94432f] dark:bg-[#df7656]/20 dark:text-[#f1b3a0]',
    summary: 'The launch is set for June 18. Maya will circulate the revised brief on Friday.',
    sourceCount: 8,
  },
  {
    id: 'review',
    sender: 'Avery Park',
    initials: 'AP',
    subject: 'Design review follow-up',
    excerpt: 'The team is aligned on the new navigation.',
    category: 'Work',
    time: '8:36',
    avatar: 'bg-[#74766f]/10 text-[#54564f] dark:bg-[#9b9d94]/15 dark:text-[#d4d2c8]',
    summary: 'The new navigation was approved. Mobile spacing and final labels are the two remaining items.',
    sourceCount: 5,
  },
  {
    id: 'receipt',
    sender: 'Riverside Books',
    initials: 'RB',
    subject: 'Your receipt is ready',
    excerpt: 'Order 4872 · $24.80',
    category: 'Receipts',
    time: 'Yesterday',
    avatar: 'bg-[#97856a]/15 text-[#6b5b40] dark:bg-[#b7a785]/15 dark:text-[#ddd0b0]',
    summary: 'A receipt for $24.80 is ready for order 4872 from Riverside Books.',
    sourceCount: 1,
  },
  {
    id: 'newsletter',
    sender: 'Northstar Weekly',
    initials: 'NW',
    subject: 'The quiet details — issue 24',
    excerpt: 'This week: small ideas with a long shelf life.',
    category: 'Newsletters',
    time: 'Yesterday',
    avatar: 'bg-[#7b817a]/10 text-[#4c514a] dark:bg-[#a3a89f]/15 dark:text-[#d6d9d1]',
    summary: 'A weekly design newsletter with three articles on thoughtful product details.',
    sourceCount: 1,
  },
];

function BrandMark() {
  return (
    <span
      aria-hidden="true"
      className="relative grid size-8 shrink-0 place-items-center rounded-[10px] bg-primary text-primary-foreground shadow-sm shadow-black/10"
    >
      <Mail className="size-4" />
      <span className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-primary ring-2 ring-background" />
    </span>
  );
}

function LandingHeader() {
  const { toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8"
      >
        <Link href="/" className="flex items-center gap-2.5" aria-label="Threadwise home">
          <BrandMark />
          <span className="text-[15px] font-semibold tracking-tight">Threadwise</span>
        </Link>

        <div className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          <a className="transition-colors hover:text-foreground" href="#features">What it does</a>
          <Link className="transition-colors hover:text-foreground" href="/demo">Product tour</Link>
          <Link className="transition-colors hover:text-foreground" href="/contact">Contact</Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Sun className="size-4 dark:hidden" />
            <Moon className="hidden size-4 dark:block" />
          </button>
          <Link
            href="/login"
            className="inline-flex h-9 items-center gap-2 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition hover:-translate-y-0.5 hover:bg-primary/90"
          >
            Get started <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </nav>
    </header>
  );
}

function InboxPreview() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [activeFolder, setActiveFolder] = useState<Folder>('All mail');
  const [selectedId, setSelectedId] = useState('launch');
  const [query, setQuery] = useState('');

  const visibleMessages = sampleMessages.filter((message) => {
    const matchesFolder = activeFolder === 'All mail' || message.category === activeFolder;
    const searchText = `${message.sender} ${message.subject} ${message.excerpt}`.toLowerCase();
    return matchesFolder && searchText.includes(query.trim().toLowerCase());
  });
  const selectedMessage = visibleMessages.find((message) => message.id === selectedId) ?? visibleMessages[0];

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.12, ease: 'easeOut' }}
      className="relative mx-auto w-full max-w-[760px] xl:mx-0"
    >
      <div className="overflow-hidden rounded-[24px] border border-border/80 bg-card/95 shadow-[0_28px_90px_-42px_rgba(38,35,27,0.3)] ring-1 ring-white/[0.04] sm:rounded-[28px]">
        <div className="flex h-[62px] items-center justify-between border-b border-border/70 px-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandMark />
            <div className="min-w-0">
              <p className="truncate text-[12px] font-semibold">Threadwise</p>
              <p className="text-[10px] text-muted-foreground">Sample mailbox</p>
            </div>
          </div>
          <span className="rounded-full border border-border/80 bg-background/70 px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] text-muted-foreground">
            PREVIEW
          </span>
        </div>

        <div className="grid sm:grid-cols-[148px_minmax(0,1fr)]">
          <aside className="hidden border-r border-border/70 bg-background/35 p-3.5 sm:block">
            <p className="mb-3 px-2 text-[9px] font-bold tracking-[0.16em] text-muted-foreground">MAILBOX</p>
            <div className="space-y-1">
              {folders.map((folder) => (
                <button
                  key={folder.name}
                  type="button"
                  aria-pressed={activeFolder === folder.name}
                  onClick={() => setActiveFolder(folder.name)}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] transition-colors ${
                    activeFolder === folder.name
                      ? 'bg-primary/10 font-semibold text-primary'
                      : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                  }`}
                >
                  {folder.name === 'All mail' ? <Inbox className="size-3.5" /> : <Tags className="size-3.5" />}
                  <span className="min-w-0 flex-1 truncate">{folder.name}</span>
                  <span className="text-[9px] tabular-nums opacity-70">{folder.count}</span>
                </button>
              ))}
            </div>
            <div className="mt-7 rounded-xl border border-border/70 bg-card/80 p-3">
              <div className="flex items-center gap-2 text-[10px] font-semibold">
                <ShieldCheck className="size-3.5 text-primary" />
                <span>Built around Gmail</span>
              </div>
              <p className="mt-1.5 text-[10px] leading-4 text-muted-foreground">Your familiar inbox, with a clearer view.</p>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4 sm:px-5">
              <div>
                <p className="text-[13px] font-semibold">Your inbox</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">A little less to scan.</p>
              </div>
              <span className="flex shrink-0 items-center gap-1.5 text-[10px] text-muted-foreground">
                <span className="size-1.5 rounded-full bg-primary" />
                Example view
              </span>
            </div>

            <div className="flex gap-1.5 overflow-x-auto px-4 pb-3 sm:hidden">
              {folders.map((folder) => (
                <button
                  key={folder.name}
                  type="button"
                  aria-pressed={activeFolder === folder.name}
                  onClick={() => setActiveFolder(folder.name)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] transition-colors ${
                    activeFolder === folder.name
                      ? 'border-primary/30 bg-primary/10 text-primary'
                      : 'border-border/70 text-muted-foreground'
                  }`}
                >
                  {folder.name}
                </button>
              ))}
            </div>

            <label className="mx-3 flex h-9 items-center gap-2 rounded-lg border border-border/70 bg-background/60 px-3 sm:mx-4">
              <Search className="size-3.5 shrink-0 text-muted-foreground" />
              <input
                aria-label="Search sample inbox"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search a name or conversation"
                className="min-w-0 flex-1 bg-transparent text-[10px] text-foreground outline-none placeholder:text-muted-foreground/80"
              />
            </label>

            <div className="space-y-1 px-3 py-3">
              {visibleMessages.map((message, index) => (
                <motion.button
                  key={message.id}
                  type="button"
                  aria-pressed={selectedMessage?.id === message.id}
                  onClick={() => setSelectedId(message.id)}
                  initial={prefersReducedMotion ? false : { opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: prefersReducedMotion ? 0 : index * 0.045 }}
                  className={`flex w-full min-w-0 items-start gap-2.5 rounded-xl border px-2.5 py-2.5 text-left transition-colors sm:px-3 ${
                    selectedMessage?.id === message.id
                      ? 'border-primary/20 bg-primary/[0.07]'
                      : 'border-transparent hover:bg-muted/55'
                  }`}
                >
                  <span className={`grid size-8 shrink-0 place-items-center rounded-full text-[9px] font-bold ${message.avatar}`}>
                    {message.initials}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-[10px] font-semibold">{message.sender}</span>
                      <span className="shrink-0 text-[9px] text-muted-foreground">{message.time}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-foreground/85">{message.subject}</span>
                    <span className="mt-1 block truncate text-[9px] text-muted-foreground">{message.excerpt}</span>
                  </span>
                  {selectedMessage?.id === message.id && (
                    <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                  )}
                </motion.button>
              ))}
              {visibleMessages.length === 0 && (
                <p className="px-3 py-6 text-center text-[11px] text-muted-foreground">No sample messages match that search.</p>
              )}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {selectedMessage && (
                <motion.div
                  key={selectedMessage.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -5 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  aria-live="polite"
                  className="mx-3 mb-3 rounded-xl border border-primary/15 bg-primary/[0.045] p-3.5 sm:mx-4 sm:mb-4 sm:p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="flex items-center gap-1.5 text-[9px] font-bold tracking-[0.13em] text-primary">
                      <Sparkles className="size-3" /> THREAD SUMMARY
                    </p>
                    <span className="flex shrink-0 items-center gap-1 text-[9px] text-muted-foreground">
                      <MessageSquareText className="size-3" /> {selectedMessage.sourceCount} messages
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] font-semibold leading-5 text-foreground">
                    {selectedMessage.summary}
                  </p>
                  <div className="mt-3 flex items-center gap-1.5 text-[9px] text-muted-foreground">
                    <FileText className="size-3" />
                    Summary linked to the original conversation
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-4 right-3 hidden items-center gap-2 rounded-full border border-border/80 bg-card px-3 py-2 text-[10px] font-medium text-muted-foreground shadow-lg sm:flex">
        <Check className="size-3.5 text-primary" />
        One inbox. A clearer picture.
      </div>
    </motion.div>
  );
}

function SummaryArtwork() {
  return (
    <div className="rounded-2xl border border-border/70 bg-background/55 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[9px] font-bold tracking-[0.13em] text-muted-foreground">THREAD SNAPSHOT</span>
        <span className="flex items-center gap-1 text-[9px] text-primary"><Sparkles className="size-3" /> 8 messages</span>
      </div>
      <div className="space-y-2">
        <div className="max-w-[90%] rounded-xl rounded-tl-sm border border-border/70 bg-card px-3 py-2 text-[10px] leading-4 text-muted-foreground">Could we move the launch to the 18th?</div>
        <div className="ml-auto max-w-[90%] rounded-xl rounded-tr-sm bg-primary/10 px-3 py-2 text-[10px] leading-4 text-foreground/80">That gives us time to finish the review.</div>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-xl border border-primary/15 bg-primary/[0.07] px-3 py-2.5">
        <Check className="size-3.5 shrink-0 text-primary" />
        <span className="text-[10px] font-semibold">Decision: launch on June 18</span>
      </div>
    </div>
  );
}

function SearchArtwork() {
  return (
    <div className="rounded-2xl border border-border/70 bg-background/55 p-4">
      <div className="flex h-9 items-center gap-2 rounded-lg border border-border/70 bg-card px-3 text-[10px] text-muted-foreground">
        <Search className="size-3.5 shrink-0" />
        <span className="truncate">When did we settle on a launch date?</span>
      </div>
      <div className="mt-3 rounded-xl border border-primary/15 bg-primary/[0.06] p-3">
        <p className="text-[9px] font-bold tracking-[0.12em] text-primary">FROM YOUR MAIL</p>
        <p className="mt-1.5 text-[11px] font-semibold leading-4">The team settled on June 18 in the launch-planning thread.</p>
        <div className="mt-2 flex items-center gap-1.5 text-[9px] text-muted-foreground">
          <FileText className="size-3" /> Launch plan · 8 messages
        </div>
      </div>
    </div>
  );
}

function ComposeArtwork() {
  return (
    <div className="rounded-2xl border border-border/70 bg-background/55 p-4">
      <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
        <span className="text-[10px] text-muted-foreground">To: Avery Park</span>
        <span className="rounded-full bg-secondary px-2 py-1 text-[9px] text-muted-foreground">Reply draft</span>
      </div>
      <p className="min-h-[64px] pt-3 text-[11px] leading-5 text-foreground/85">
        Thanks for the notes. I’ve updated the plan with the June 18 date and will share the revised brief on Friday.
      </p>
      <div className="flex items-center justify-between border-t border-border/60 pt-2.5">
        <span className="flex items-center gap-1.5 text-[9px] text-muted-foreground"><PenLine className="size-3" /> Context-aware starting point</span>
        <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground"><ArrowRight className="size-3" /></span>
      </div>
    </div>
  );
}

const featureCards = [
  {
    step: '01',
    icon: Sparkles,
    title: 'Get the point without rereading everything.',
    description: 'Long conversations become concise summaries, with key decisions easy to spot.',
    artwork: <SummaryArtwork />,
  },
  {
    step: '02',
    icon: Search,
    title: 'Ask your inbox a real question.',
    description: 'Search by what you remember, then follow the answer back to its source thread.',
    artwork: <SearchArtwork />,
  },
  {
    step: '03',
    icon: PenLine,
    title: 'Start your reply with the context in hand.',
    description: 'Get a useful first draft based on the conversation, ready for your own edits.',
    artwork: <ComposeArtwork />,
  },
];

function FeatureSection() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <section id="features" className="scroll-mt-24 border-t border-border/60 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-14 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.18em] text-primary">
              <span className="h-px w-6 bg-primary" /> LESS INBOX WORK
            </p>
            <h2 className="mt-4 font-serif text-3xl font-medium leading-tight tracking-[-0.04em] sm:text-4xl md:text-5xl">
              The useful parts,<br className="hidden sm:block" /> closer to the surface.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            From sorting to the send button, Threadwise makes the busywork smaller without taking you out of the conversation.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {featureCards.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.article
                key={feature.step}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : index * 0.08, ease: 'easeOut' }}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                className="group flex min-w-0 flex-col rounded-[22px] border border-border/75 bg-card/75 p-4 transition-colors hover:border-primary/25 sm:p-5"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-4" />
                  </span>
                  <span className="text-[10px] font-semibold tabular-nums tracking-[0.14em] text-muted-foreground/70">
                    {feature.step}
                  </span>
                </div>
                {feature.artwork}
                <h3 className="mt-5 font-serif text-[18px] font-medium leading-snug tracking-tight">{feature.title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-muted-foreground">{feature.description}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function LandingFooter() {
  return (
    <footer className="border-t border-border/60 px-5 py-7 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-xs sm:flex-row">
        <Link href="/" className="flex items-center gap-2" aria-label="Threadwise home">
          <BrandMark />
          <span className="font-semibold">Threadwise</span>
        </Link>
        <p className="text-muted-foreground">A calmer way to work through email.</p>
        <div className="flex gap-5 text-muted-foreground">
          <Link className="transition-colors hover:text-foreground" href="/privacy">Privacy</Link>
          <Link className="transition-colors hover:text-foreground" href="/terms">Terms</Link>
          <Link className="transition-colors hover:text-foreground" href="/contact">Contact</Link>
        </div>
      </div>
    </footer>
  );
}

export default function ThreadwiseLanding() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <div className={`${styles.landing} relative isolate min-h-screen overflow-hidden bg-background text-foreground selection:bg-primary/25`}>
      <LandingHeader />

      <main>
        <section className="px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:pt-24">
          <div className="mx-auto grid max-w-7xl items-center gap-14 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:gap-8">
            <div className="relative z-10 mx-auto w-full max-w-[560px] xl:mx-0">
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/[0.07] px-3.5 py-2 text-[10px] font-semibold tracking-[0.07em] text-primary sm:text-[11px]"
              >
                <span className="relative flex size-2">
                  <motion.span
                    animate={prefersReducedMotion ? undefined : { scale: [1, 1.7, 1], opacity: [0.8, 0.25, 0.8] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute inset-0 rounded-full bg-primary"
                  />
                </span>
                EMAIL, WITH A LITTLE MORE CLARITY
                <ChevronRight className="size-3 opacity-60" />
              </motion.p>

              <motion.h1
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.58, delay: 0.06, ease: 'easeOut' }}
                className="mt-7 font-serif text-balance text-[clamp(3.1rem,5.5vw,5.1rem)] font-medium leading-[0.98] tracking-[-0.065em]"
              >
                Find the signal
                <br />
                in your <span className="relative inline-block text-primary after:absolute after:inset-x-0 after:-bottom-1 after:h-[3px] after:rounded-full after:bg-primary/35">inbox.</span>
              </motion.h1>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.14, ease: 'easeOut' }}
                className="mt-6 max-w-[480px] text-[15px] leading-7 text-muted-foreground sm:text-[17px] sm:leading-8"
              >
                Threadwise organizes Gmail, brings long conversations down to the essentials, and helps you write a thoughtful reply—without losing the thread.
              </motion.p>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.22, ease: 'easeOut' }}
                className="mt-8 flex flex-col gap-3 sm:flex-row"
              >
                <Link
                  href="/login"
                  className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[13px] font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:bg-primary/90"
                >
                  Connect Gmail
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/demo"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card/45 px-6 text-[13px] font-semibold text-foreground transition hover:border-primary/30 hover:bg-card"
                >
                  Explore the product
                  <ChevronRight className="size-4 text-muted-foreground" />
                </Link>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.38 }}
                className="mt-6 flex items-center gap-2 text-[11px] text-muted-foreground"
              >
                <Check className="size-3.5 text-primary" />
                Works with the Gmail account you already use.
              </motion.div>
            </div>

            <InboxPreview />
          </div>

          <div className="mx-auto mt-16 flex max-w-7xl flex-col gap-4 border-t border-border/60 pt-5 text-[10px] font-medium tracking-[0.11em] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span className="uppercase">A calmer way to work through email</span>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-[11px] normal-case tracking-normal text-foreground/75">
              <span className="flex items-center gap-1.5"><Tags className="size-3.5 text-primary" /> Useful categories</span>
              <span className="flex items-center gap-1.5"><MessageSquareText className="size-3.5 text-primary" /> Thread summaries</span>
              <span className="flex items-center gap-1.5"><Search className="size-3.5 text-primary" /> Answers from your inbox</span>
              <span className="flex items-center gap-1.5"><PenLine className="size-3.5 text-primary" /> Thoughtful first drafts</span>
            </div>
          </div>
        </section>

        <FeatureSection />

        <section className="px-5 pb-20 pt-4 sm:px-8 sm:pb-28">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="relative mx-auto max-w-7xl overflow-hidden rounded-[26px] border border-border bg-secondary/60 px-6 py-10 sm:px-10 sm:py-12 lg:px-14"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-1/3 border-l border-primary/15 bg-primary/[0.035]" />
            <div className="relative flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-[10px] font-bold tracking-[0.18em] text-primary">MAKE ROOM FOR THE WORK</p>
                <h2 className="mt-3 font-serif text-3xl font-medium tracking-[-0.045em] sm:text-4xl">A clearer inbox is a good place to start.</h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
                  Bring your Gmail together with summaries, useful categories, inbox search, and thoughtful drafts.
                </p>
              </div>
              <Link
                href="/login"
                className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[13px] font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:bg-primary/90"
              >
                Get started <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
