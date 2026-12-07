'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { getCategoryStyle } from '@/utils/category';
import {
  Inbox,
  MessageSquare,
  PenTool,
  LogOut,
  RefreshCw,
  Sun,
  Moon,
  Tag,
  ChevronDown,
  Folder,
  PlayCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from '@/components/Logo';

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const user = useAppStore((s) => s.user);
  const gmailEmail = useAppStore((s) => s.gmailEmail);
  const logout = useAppStore((s) => s.logout);

  const syncing = useAppStore((s) => s.syncing);
  const syncStatus = useAppStore((s) => s.syncStatus);
  const syncProgress = useAppStore((s) => s.syncProgress);
  const fetchSyncStatus = useAppStore((s) => s.fetchSyncStatus);
  const triggerSync = useAppStore((s) => s.triggerSync);

  const { theme, toggleTheme } = useTheme();
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  useEffect(() => {
    fetchSyncStatus();
  }, [fetchSyncStatus]);

  const handleSync = async () => {
    await triggerSync();
    if (pathname === '/dashboard') {
      router.refresh();
    }
  };

  const activeCategory = searchParams.get('category');
  const syncStatusLabel = syncStatus === 'synced' ? 'Up to date' : syncStatus === 'error' ? 'Error' : 'Needs Update';
  const syncStatusColor = syncStatus === 'synced' ? 'bg-cat-personal' : syncStatus === 'error' ? 'bg-destructive' : 'bg-cat-notification';
  const syncStatusText = syncStatus === 'synced' ? 'text-success' : syncStatus === 'error' ? 'text-destructive' : 'text-muted-foreground';
  const syncPercent = syncProgress?.total ? Math.round(((syncProgress.processed || 0) / syncProgress.total) * 100) : 0;
  const accountLabel = gmailEmail || user?.email || 'Not Linked';

  const categories = [
    { name: 'Professional' },
    { name: 'Personal' },
    { name: 'Notification' },
    { name: 'Finance' },
    { name: 'Newsletter' },
    { name: 'Job' },
  ];

  return (
    <aside className="w-[270px] border-r border-sidebar-border bg-sidebar text-sidebar-foreground flex flex-col h-screen shrink-0">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-5 gap-3 shrink-0">
        <Logo size="md" />
        <span className="text-[19px] font-extrabold tracking-[-0.03em] leading-none text-foreground whitespace-nowrap">Auto Mail</span>
      </div>

      {/* Sync Control Block */}
      <div className="px-3.5 pb-4 shrink-0">
        <div className="rounded-lg border border-border bg-card p-3 flex flex-col gap-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex justify-between items-center">
            <span className="micro-label text-muted-foreground">Inbox Sync</span>
            <span className={`flex items-center gap-1.5 text-[12px] font-semibold ${syncing ? 'text-muted-foreground tabular-nums' : syncStatusText}`}>
              <span className={`size-2 rounded-full ${syncing ? 'bg-cat-notification animate-pulse' : syncStatusColor}`} />
              {syncing ? `${syncPercent}%` : syncStatusLabel}
            </span>
          </div>

          {syncing ? (
            <div className="flex flex-col gap-2 pb-0.5">
              <span className="flex items-center gap-1.5 text-[12px] font-semibold text-muted-foreground min-w-0">
                <RefreshCw className="size-3.5 shrink-0 animate-spin" />
                <span className="truncate">{syncProgress?.statusMessage || 'Updating emails...'}</span>
              </span>
              <div className="h-1.5 w-full bg-secondary overflow-hidden rounded-full">
                <div
                  className="h-full rounded-full bg-foreground transition-[width] duration-500 ease-glide"
                  style={{ width: syncProgress?.total ? `${(syncProgress.processed || 0) / syncProgress.total * 100}%` : '0%' }}
                />
              </div>
            </div>
          ) : (
            <Button
              onClick={handleSync}
              disabled={syncing}
              variant="outline"
              size="sm"
              className="w-full h-9 rounded-[9px] text-[13px]"
            >
              <RefreshCw className="size-3.5 stroke-[2.4px]" />
              Refresh Emails
            </Button>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3.5 flex flex-col gap-5 overflow-y-auto pb-6">
        <div className="flex flex-col gap-0.5">
          <span className="micro-label text-muted-foreground px-2 pt-1 pb-2">
            Workspace
          </span>
          {[
            { id: 'inbox', label: 'Inbox', icon: Inbox, path: '/dashboard', active: pathname === '/dashboard' && !activeCategory },
            { id: 'chat', label: 'AI Search', icon: MessageSquare, path: '/dashboard/chat', active: pathname === '/dashboard/chat' },
            { id: 'compose', label: 'Compose', icon: PenTool, path: '/dashboard/compose', active: pathname === '/dashboard/compose' },
            { id: 'demo', label: 'Watch Demo', icon: PlayCircle, path: '/demo', active: pathname === '/demo' },
          ].map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              className={`relative w-full h-auto justify-start gap-3 rounded-[9px] px-3 py-[9px] text-[14px] ${item.active ? 'bg-secondary font-bold text-foreground hover:bg-secondary' : 'font-medium text-muted-foreground hover:text-foreground'}`}
              onClick={() => router.push(item.path)}
            >
              {item.active && (
                <motion.div
                  layoutId="sidebar-active"
                  transition={{ type: 'spring', damping: 26, stiffness: 320 }}
                  className="absolute -left-3.5 top-1/2 -translate-y-1/2 w-1 h-[22px] bg-foreground rounded-r-full"
                />
              )}
              <item.icon className={`size-[18px] ${item.active ? 'stroke-[2.6px]' : 'stroke-2'}`} />
              {item.label}
            </Button>
          ))}
        </div>

        {/* Categories Section */}
        <div className="flex flex-col gap-0.5">
          <Button
            variant="ghost"
            className="w-full h-auto justify-between rounded-[9px] px-3 py-2 text-[14px] font-bold text-ink-2 hover:text-foreground"
            onClick={() => setCategoriesOpen(!categoriesOpen)}
          >
            <span className="flex items-center gap-2.5">
              <Folder className="size-[17px] stroke-[2.2px]" />
              Mail Categories
            </span>
            <ChevronDown className={`size-4 text-muted-foreground transition-transform duration-300 ease-glide ${categoriesOpen ? '' : '-rotate-90'}`} />
          </Button>

          <AnimatePresence initial={false}>
            {categoriesOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden flex flex-col gap-0.5 pt-1"
              >
                {categories.map((cat) => {
                  const isActive = activeCategory === cat.name;
                  const style = getCategoryStyle(cat.name);
                  return (
                    <button
                      key={cat.name}
                      type="button"
                      className={`press flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[9px] pl-[22px] pr-3 text-[14px] outline-none focus-visible:ring-2 focus-visible:ring-ring/30 ${isActive ? `${style.chip} font-bold` : 'font-medium text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
                      onClick={() => router.push(`/dashboard?category=${cat.name}`)}
                    >
                      <Tag className={`size-[15px] stroke-[2.2px] ${style.icon}`} />
                      <span>{cat.name}</span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      {/* Footer System Control panel */}
      <div className="p-3.5 border-t border-sidebar-border shrink-0 flex flex-col gap-3">
        <div className="flex items-center gap-3 px-1.5">
          <Avatar initial={accountLabel.charAt(0).toUpperCase()} size={32} />
          <span className="min-w-0 truncate text-[13px] font-bold text-foreground">
            {accountLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={toggleTheme}
            variant="outline"
            size="sm"
            className="flex-1 h-8 text-muted-foreground hover:text-foreground"
          >
            {theme === 'dark' ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
            {theme === 'dark' ? 'Light' : 'Dark'}
          </Button>
          <Button
            onClick={logout}
            variant="outline"
            size="sm"
            className="flex-1 h-8 text-muted-foreground hover:border-destructive/25 hover:bg-danger-soft hover:text-destructive"
          >
            <LogOut className="size-3.5" />
            Logout
          </Button>
        </div>
      </div>
    </aside>
  );
}
