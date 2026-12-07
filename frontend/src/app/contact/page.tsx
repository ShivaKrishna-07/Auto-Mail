'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  Globe, 
  Code2 
} from 'lucide-react';

const GithubIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/Logo';

export default function ContactPage() {
  const contactLinks = [
    {
      name: 'Email',
      value: 'shivakrishna6032@gmail.com',
      href: 'mailto:shivakrishna6032@gmail.com',
      icon: <Mail className="w-5 h-5" />,
      color: 'text-cat-professional-ink',
      bg: 'bg-cat-professional-soft'
    },
    {
      name: 'Mobile',
      value: '+91 8523014759',
      href: 'tel:+918523014759',
      icon: <Phone className="w-5 h-5" />,
      color: 'text-cat-personal-ink',
      bg: 'bg-cat-personal-soft'
    },
    {
      name: 'Portfolio',
      value: 'shivakrishna.vercel.app',
      href: 'https://shivakrishna.vercel.app',
      icon: <Globe className="w-5 h-5" />,
      color: 'text-primary',
      bg: 'bg-primary-soft'
    },
    {
      name: 'LinkedIn',
      value: 'linkedin.com/in/shivaaa07',
      href: 'https://www.linkedin.com/in/shivaaa07/',
      icon: <LinkedinIcon className="w-5 h-5" />,
      color: 'text-cat-professional-ink',
      bg: 'bg-cat-professional-soft'
    },
    {
      name: 'GitHub',
      value: 'github.com/ShivaKrishna-07',
      href: 'https://github.com/ShivaKrishna-07',
      icon: <GithubIcon className="w-5 h-5" />,
      color: 'text-foreground',
      bg: 'bg-secondary'
    },
    {
      name: 'LeetCode',
      value: 'leetcode.com/u/shiva__7',
      href: 'https://leetcode.com/u/shiva__7/',
      icon: <Code2 className="w-5 h-5" />,
      color: 'text-cat-job-ink',
      bg: 'bg-cat-job-soft'
    }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      
      {/* Navbar Minimal */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/75 backdrop-blur-xl border-b border-border/60">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <Logo size="md" className="transition-transform duration-300 ease-spring group-hover:scale-105 group-hover:-rotate-3" />
            <span className="text-[19px] font-extrabold tracking-[-0.03em]">Auto Mail</span>
          </Link>
          
          <Link href="/">
            <Button variant="outline" size="sm" className="h-9 rounded-full px-4 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-3.5 stroke-[2.4px]" />
              Back to Home
            </Button>
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative canvas-glow min-h-screen">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px] dot-grid" />
        <main className="relative pt-36 pb-24 px-6 flex flex-col items-center max-w-4xl mx-auto">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 140 }}
            className="text-center space-y-4 mb-14"
          >
            <div className="inline-flex items-center rounded-full bg-primary-soft px-3.5 py-1.5 text-[12px] font-bold text-primary-ink mb-2">
              <span>Get in touch</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-[-0.04em]">
              Contact Information
            </h1>
            <p className="text-muted-foreground text-lg max-w-lg mx-auto leading-relaxed">
              Feel free to reach out to me through any of the platforms below. I'm always open to discussing new opportunities and ideas.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
            {contactLinks.map((link, idx) => (
              <a 
                key={idx} 
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="press p-4 rounded-2xl bg-card shadow-card hover:shadow-soft hover:-translate-y-0.5 flex items-center gap-4 group animate-rise"
                style={{ animationDelay: `${120 + idx * 50}ms` }}
              >
                <div className={`size-12 shrink-0 rounded-xl flex items-center justify-center ${link.bg} ${link.color} transition-transform duration-300 ease-spring group-hover:scale-110`}>
                  {link.icon}
                </div>
                <div className="flex flex-col overflow-hidden">
                  <span className="text-[14px] font-bold text-foreground">
                    {link.name}
                  </span>
                  <span className="text-[14px] text-muted-foreground truncate group-hover:text-foreground transition-colors">
                    {link.value}
                  </span>
                </div>
              </a>
            ))}
          </div>

        </main>
      </div>
    </div>
  );
}
