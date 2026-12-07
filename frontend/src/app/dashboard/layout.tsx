'use client';

import React, { useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Sidebar } from '@/components/Sidebar';
import { RefreshCw } from 'lucide-react';
import { Logo } from '@/components/Logo';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loadingSession, loadUserSession } = useAuth();

  useEffect(() => {
    loadUserSession();
  }, [loadUserSession]);

  useEffect(() => {
    // Redirect if session loading is complete and no user profile is found
    if (!loadingSession && !user) {
      router.push('/login');
    }
  }, [loadingSession, user, router]);

  if (loadingSession) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-5 canvas-glow text-foreground">
        <Logo size="xl" className="animate-pop shadow-lift" />
        <RefreshCw className="size-5 text-muted-foreground animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground transition-colors duration-300">
      <Suspense fallback={<div className="w-[270px] shrink-0 border-r border-sidebar-border bg-sidebar" />}>
        <Sidebar />
      </Suspense>
      <main className="flex-1 flex flex-col h-full min-w-0 overflow-hidden relative">
        {children}
      </main>
    </div>
  );
}
