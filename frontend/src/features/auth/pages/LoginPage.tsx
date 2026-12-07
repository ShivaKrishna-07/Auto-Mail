'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { Mail, Sparkles, Shield, RefreshCw, Sun, Moon, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Logo } from '@/components/Logo';

export function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const { initiateLogin } = useAuth();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    // Check if token exists, auto-redirect to dashboard
    const token = localStorage.getItem('gmail_auth_token');
    if (token) {
      window.location.href = '/dashboard';
    }

    // Set initial theme based on store preference
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const handleLoginClick = () => {
    setShowConsentModal(true);
  };

  const handleLogin = async () => {
    setShowConsentModal(false);
    setLoading(true);
    setError(null);
    try {
      await initiateLogin();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to initialize Google Login. Ensure backend is running.');
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center canvas-glow text-foreground overflow-hidden transition-colors duration-300">
      <div className="pointer-events-none absolute inset-0 dot-grid" />

      {/* Top Actions: Back Button & Theme Switcher */}
      <div className="absolute top-6 left-6 z-10">
        <Link href="/">
          <Button 
            variant="outline" 
            size="sm" 
            className="h-9 rounded-full px-4 text-muted-foreground hover:text-foreground shadow-card"
          >
            <ArrowLeft className="size-3.5 stroke-[2.4px]" />
            Back
          </Button>
        </Link>
      </div>

      <div className="absolute top-6 right-6 z-10">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={toggleTheme} 
          className="h-9 rounded-full px-4 text-muted-foreground hover:text-foreground shadow-card"
        >
          {theme === 'dark' ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
          {theme === 'dark' ? 'Light' : 'Dark'}
        </Button>
      </div>

      <div className="w-full max-w-md p-6 relative z-10">
        <div className="rounded-[28px] bg-card shadow-lift px-8 py-10 sm:px-10 flex flex-col items-center text-center animate-rise">
          <Logo size="xl" className="size-16 text-[36px] mb-6 shadow-[0_14px_30px_rgba(15,23,42,0.18)] animate-pop" />
          <h1 className="text-[34px] font-extrabold tracking-[-0.04em] leading-none text-foreground mb-3">
            Auto Mail
          </h1>
          <p className="text-muted-foreground text-[14px] leading-relaxed max-w-sm mx-auto">
            Sync your emails, ask questions about your history, automatically categorize, and draft fast replies.
          </p>

          <div className="w-full h-px bg-line-soft my-7" />

          <h2 className="text-[20px] font-extrabold tracking-[-0.03em] text-foreground">Connect your Account</h2>
          <p className="text-[13px] text-muted-foreground mt-1.5 mb-6">
            Securely authenticate via Google OAuth to access your workspace.
          </p>

          <Button
            onClick={handleLoginClick}
            disabled={loading}
            size="lg"
            className="w-full h-14 rounded-2xl text-[15px] gap-3 shadow-soft"
          >
            {loading ? (
              <>
                <RefreshCw className="size-5 animate-spin" />
                Connecting to Google...
              </>
            ) : (
              <>
                <span className="size-7 rounded-full bg-white flex items-center justify-center">
                  <svg className="size-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                </span>
                Sign in with Google
              </>
            )}
          </Button>

          {error && (
            <div className="mt-4 w-full p-3 text-[13px] font-medium rounded-xl bg-danger-soft text-destructive text-center animate-rise">
              {error}
            </div>
          )}
        </div>

        <p className="text-center text-[11px] leading-relaxed text-muted-foreground mt-6 px-4">
          By signing in, you grant read-write access to read emails and draft responses inside a sandbox environment. Your credentials are encrypted.
        </p>
      </div>

      <Dialog open={showConsentModal} onOpenChange={setShowConsentModal}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl">
              <span className="size-9 rounded-[10px] bg-primary-soft flex items-center justify-center">
                <Shield className="size-[18px] text-primary stroke-[2.4px]" />
              </span>
              Demo Notice
            </DialogTitle>
            <DialogDescription className="pt-1">
              This app is currently awaiting Google's OAuth verification. Google will ask for Gmail permissions.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3">
            <div className="bg-warn-soft p-4 rounded-2xl">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 p-1.5 bg-card rounded-lg shadow-card">
                  <Shield className="size-4 text-warn" />
                </div>
                <div>
                  <h4 className="text-[14px] font-bold text-foreground">If you see an "App isn't verified" screen:</h4>
                  <ol className="text-[13px] text-ink-2 mt-2 space-y-1.5 list-decimal list-inside">
                    <li>Click <strong className="text-foreground font-bold">"Advanced"</strong></li>
                    <li>Click the <strong className="text-foreground font-bold">"Go to auto-mail-9wyd.onrender.com (unsafe)"</strong> option</li>
                    <li>Continue with Google Sign-In</li>
                  </ol>
                </div>
              </div>
            </div>
            
            <div className="bg-secondary p-3.5 rounded-xl">
              <p className="text-[12px] text-muted-foreground leading-relaxed text-center">
                Your Google credentials remain secure and are never stored by Auto Mail. We do not use your personal Gmail data to train AI models, and you can revoke access anytime.
              </p>
            </div>
          </div>
          <DialogFooter className="sm:justify-between items-center bg-transparent border-t-0 p-0 mx-0 mb-0 pt-1">
            <Button variant="ghost" onClick={() => setShowConsentModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleLogin} className="px-5">
              Continue to Google
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
