import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

const STEPS = [
  {
    title: "Smart Categories",
    text: "Auto Mail analyzes incoming emails and automatically routes them to designated folders like Bills, Newsletters, or Personal.",
  },
  {
    title: "Instant AI Drafts",
    text: "Provide a brief 5-word instruction and the AI instantly generates a fully formatted, professional email reply.",
  },
  {
    title: "Semantic Search Chat",
    text: "Chat naturally with your entire inbox. \"What did Sarah say about the marketing budget last week?\"",
  },
];

export default function DemoPage() {
  return (
    <div className="relative min-h-screen canvas-glow flex flex-col items-center py-20 px-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] dot-grid" />

      {/* Navigation */}
      <div className="relative w-full max-w-5xl mb-10 flex items-center justify-between">
        <Link href="/">
          <Button variant="outline" size="sm" className="h-9 rounded-full px-4 text-muted-foreground hover:text-foreground shadow-card">
            <ArrowLeft className="size-3.5 stroke-[2.4px]" />
            Back to Home
          </Button>
        </Link>
        <div className="micro-label text-muted-foreground">
          Auto Mail Demo
        </div>
      </div>

      <div className="relative max-w-5xl w-full text-center space-y-14">
        {/* Header */}
        <div className="space-y-4 animate-rise">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-[-0.045em] leading-[1.05] text-foreground">
            See Auto Mail in Action
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Discover how our AI-powered email assistant categorizes your inbox,
            generates brilliant drafts, and answers questions about your email
            history in seconds.
          </p>
        </div>

        {/* Video Container Placeholder */}
        <div className="relative mx-auto max-w-4xl rounded-3xl overflow-hidden bg-card shadow-lift aspect-video flex items-center justify-center animate-rise" style={{ animationDelay: "100ms" }}>
          <video
            src="/media/automail-film.mp4"
            poster="/media/automail-film-poster.jpg"
            controls
            preload="metadata"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Features Preview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left pt-6">
          {STEPS.map((s, i) => (
            <div key={s.title} className="p-7 rounded-3xl bg-card shadow-card space-y-3 transition-shadow duration-300 hover:shadow-soft animate-rise" style={{ animationDelay: `${180 + i * 70}ms` }}>
              <div className="size-10 rounded-xl bg-primary-soft flex items-center justify-center text-primary-ink mb-4">
                <span className="font-extrabold tabular-nums">{i + 1}</span>
              </div>
              <h3 className="font-extrabold text-lg tracking-[-0.02em]">{s.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
