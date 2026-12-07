'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, PlayCircle, FolderOpen, Search, FileText, PenTool, ShieldCheck, RefreshCw, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/Logo';
import { useTheme } from '@/hooks/useTheme';

// The feature cards, each with its tile in one of the video's tints
const FEATURES = [
  {
    wide: true,
    icon: FolderOpen,
    tile: 'bg-cat-professional-soft text-cat-professional-ink',
    title: 'Automatic Folders',
    text: 'Receipts go to Finance, newsletters group together, and important work emails stay front and center. You never have to drag-and-drop an email again.',
  },
  {
    wide: false,
    icon: Search,
    tile: 'bg-primary-soft text-primary',
    title: 'Find Anything Instantly',
    text: 'Ask questions like "When is my flight?" and get the exact answer immediately.',
  },
  {
    wide: false,
    icon: PenTool,
    tile: 'bg-cat-personal-soft text-cat-personal-ink',
    title: 'Quick Replies',
    text: "Generate professional, ready-to-send responses in one click, perfectly matching the conversation's tone.",
  },
  {
    wide: true,
    icon: FileText,
    tile: 'bg-cat-notification-soft text-cat-notification-ink',
    title: 'Read Less, Know More',
    text: 'Long, messy email chains are instantly boiled down into a two-sentence summary. You get the gist immediately without scrolling.',
  },
  {
    wide: false,
    icon: ShieldCheck,
    tile: 'bg-success-soft text-success',
    title: 'Your Data is Yours',
    text: "Secure access. We don't read your emails or use them to train public models.",
  },
  {
    wide: true,
    icon: RefreshCw,
    tile: 'bg-secondary text-foreground',
    title: 'Always Up to Date',
    text: 'We stay perfectly synced with your Gmail account in the background. If you read or delete an email here, it updates there.',
  },
];

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();

  // Ensure smooth scrolling for anchor links
  useEffect(() => {
    document.documentElement.classList.add('scroll-smooth');
    return () => {
      document.documentElement.classList.remove('scroll-smooth');
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans overflow-x-hidden">
      
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/75 backdrop-blur-xl border-b border-border/60">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <Logo size="md" className="transition-transform duration-300 ease-spring group-hover:scale-105 group-hover:-rotate-3" />
            <span className="text-[19px] font-extrabold tracking-[-0.03em]">Auto Mail</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-8 text-[14px] font-semibold text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <Link href="/demo" className="hover:text-foreground transition-colors">Demo</Link>
            <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleTheme} 
              className="size-9 rounded-full"
            >
              {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
            <Link href="/login">
              <Button variant="ghost" size="sm" className="hidden sm:flex h-9 px-4 rounded-full text-[13px] text-foreground">Sign In</Button>
            </Link>
            <Link href="/login">
              <Button size="sm" className="h-9 px-5 rounded-full text-[13px]">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section, on the video's lit canvas */}
      <div className="relative canvas-glow">
        <div className="pointer-events-none absolute inset-0 dot-grid" />
        <section className="pt-44 pb-32 px-6 relative z-10 flex flex-col items-center text-center max-w-5xl mx-auto">
          <div className="space-y-8 w-full">
            <h1 className="text-5xl md:text-[84px] font-extrabold tracking-[-0.05em] text-foreground leading-[1.02] animate-rise">
              A smarter inbox <br className="hidden md:block" />
              <span className="text-primary font-black">for your work.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-rise" style={{ animationDelay: '90ms' }}>
              Stop spending hours organizing and reading emails. Auto Mail automatically sorts your messages, writes quick summaries, and helps you reply faster.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 animate-rise" style={{ animationDelay: '180ms' }}>
              <Link href="/login">
                <Button size="lg" className="group/cta h-13 px-7 rounded-full text-[15px] shadow-lift">
                  Try it for free
                  <ArrowRight className="size-4 stroke-[2.6px] transition-transform duration-300 ease-spring group-hover/cta:translate-x-1" />
                </Button>
              </Link>
              <Link href="/demo">
                <Button size="lg" variant="outline" className="group/demo h-13 px-7 rounded-full text-[15px] shadow-card">
                  <PlayCircle className="size-5 text-muted-foreground transition-colors group-hover/demo:text-primary" />
                  See how it works
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Features Section (Bento Style) */}
      <section id="features" className="py-28 px-6 border-t border-border/60">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <span className="micro-label text-primary">Features</span>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-[-0.04em] leading-[1.05]">Everything works automatically</h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              We handle the messy parts of email so you don't have to. Connect your account once, and watch your inbox organize itself.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ type: 'spring', damping: 20, stiffness: 140, delay: (i % 3) * 0.06 }}
                className={`${f.wide ? 'md:col-span-2' : ''} p-8 rounded-3xl bg-card shadow-card flex flex-col justify-between transition-shadow duration-300 hover:shadow-soft`}
              >
                <div className={`space-y-4 ${f.wide ? 'max-w-md' : ''}`}>
                  <div className={`size-12 rounded-2xl flex items-center justify-center ${f.tile}`}>
                    <f.icon className="size-6 stroke-[2.2px]" />
                  </div>
                  <h3 className="text-2xl font-extrabold tracking-[-0.03em]">{f.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {f.text}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-border/60 bg-card text-sm">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <Logo size="sm" />
            <span className="font-extrabold tracking-[-0.02em] text-foreground">Auto Mail</span>
          </div>
          
          <div className="text-muted-foreground">
            Built for the <strong className="text-foreground font-bold">Repeatless Assignment</strong>.
          </div>

          <div className="flex items-center gap-6 font-semibold text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
