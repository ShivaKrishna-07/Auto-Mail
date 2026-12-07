'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { RefreshCw, CheckCircle2, XCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

function GoogleCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    // Check for error from backend redirect
    const error = searchParams.get('error');
    if (error) {
      setStatus('error');
      setErrorMessage(decodeURIComponent(error));
      return;
    }

    // Read token and user from backend redirect query params
    const token = searchParams.get('token');
    const userParam = searchParams.get('user');

    if (!token) {
      setStatus('error');
      setErrorMessage('Authentication token is missing from callback.');
      return;
    }

    try {
      // Store credentials in localStorage
      localStorage.setItem('gmail_auth_token', token);
      if (userParam) {
        localStorage.setItem('gmail_user_data', userParam);
      }

      setStatus('success');

      setTimeout(() => {
        router.push('/dashboard');
      }, 1500);
    } catch (err: any) {
      console.error('Callback error:', err);
      setStatus('error');
      setErrorMessage(err.message || 'Failed to process authentication.');
    }
  }, [searchParams, router]);

  return (
    <div className="w-full max-w-md rounded-[28px] bg-card shadow-lift px-8 py-10 text-center relative z-10 animate-rise">
      {status === 'loading' && (
        <div className="flex flex-col items-center gap-4">
          <span className="size-16 rounded-2xl bg-primary-soft flex items-center justify-center">
            <RefreshCw className="size-7 text-primary stroke-[2.4px] animate-spin" />
          </span>
          <h2 className="text-[22px] font-extrabold tracking-[-0.03em]">Authenticating Workspace</h2>
          <p className="text-[13px] text-muted-foreground max-w-xs mx-auto leading-relaxed">
            Processing your authentication credentials and linking your inbox.
          </p>
        </div>
      )}

      {status === 'success' && (
        <div className="flex flex-col items-center gap-4">
          <span className="size-16 rounded-full bg-success flex items-center justify-center animate-pop">
            <CheckCircle2 className="size-8 text-white stroke-[2.6px]" />
          </span>
          <h2 className="text-[22px] font-extrabold tracking-[-0.03em]">Successfully Connected!</h2>
          <p className="text-[13px] text-muted-foreground max-w-xs mx-auto leading-relaxed">
            Workspace synced. Launching your email intelligence dashboard.
          </p>
        </div>
      )}

      {status === 'error' && (
        <div className="flex flex-col items-center gap-4">
          <span className="size-16 rounded-2xl bg-danger-soft flex items-center justify-center animate-pop">
            <XCircle className="size-8 text-destructive stroke-[2.4px]" />
          </span>
          <h2 className="text-[22px] font-extrabold tracking-[-0.03em] text-foreground">Connection Failed</h2>
          <p className="text-[13px] text-muted-foreground max-w-xs mx-auto leading-relaxed">
            {errorMessage}
          </p>
          <button
            onClick={() => router.push('/login')}
            className="press mt-2 h-10 px-5 text-[13px] font-bold rounded-[10px] bg-foreground text-background hover:bg-foreground/85 cursor-pointer"
          >
            Go Back to Sign In
          </button>
        </div>
      )}
    </div>
  );
}

export function GoogleCallback() {
  return (
    <div className="relative min-h-screen flex items-center justify-center p-6 canvas-glow text-foreground transition-colors duration-300">
      <div className="pointer-events-none absolute inset-0 dot-grid" />
      <Suspense fallback={
        <div className="w-full max-w-md rounded-[28px] bg-card shadow-lift px-8 py-10 text-center relative z-10 flex flex-col items-center gap-4">
          <span className="size-16 rounded-2xl bg-primary-soft flex items-center justify-center">
            <RefreshCw className="size-7 text-primary stroke-[2.4px] animate-spin" />
          </span>
          <h2 className="text-[22px] font-extrabold tracking-[-0.03em]">Loading Authorization Details</h2>
        </div>
      }>
        <GoogleCallbackContent />
      </Suspense>
    </div>
  );
}
