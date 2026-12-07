'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter, usePathname, useParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useThreads } from '../hooks/useThreads';
import { useThreadDetails } from '../hooks/useThreadDetails';
import { useSendReplyMutation, useDraftReplyMutation, useSummarizeThreadMutation, useCategorizeThreadMutation, useCategorizeAllMutation, useUncategorizedCountQuery } from '../hooks/useInboxMutations';
import { useAIErrorHandler } from '@/hooks/useAIErrorHandler';
import { getCategoryColor, getCategoryStyle } from '@/utils/category';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { 
  RefreshCw, 
  Sparkles, 
  Send, 
  User, 
  Calendar,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mail,
  Tag,
  Paperclip,
  Clock,
  MoreVertical,
  Reply
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Thread {
  id: string;
  subject: string;
  snippet: string;
  lastMessageDate: string;
  summary: string | null;
}

interface Email {
  id: string;
  sender: string;
  receiver: string;
  subject: string;
  body: string;
  html: string | null;
  internalDate: string;
  category: string;
  summary: string | null;
}

export function InboxPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const categoryFilter = searchParams.get('category');
  const queryClient = useQueryClient();
  
  const selectedThreadId = (params.threadId as string) || null;
  
  const [prompt, setPrompt] = useState('');
  const [draft, setDraft] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const { 
    data: threadsResponse, 
    isLoading: loadingThreads, 
  } = useThreads(categoryFilter || undefined, currentPage, limit);

  const threads = threadsResponse?.data || [];
  const totalThreads = threadsResponse?.total || 0;

  const { 
    data: details = null, 
    isLoading: loadingDetails,
  } = useThreadDetails(selectedThreadId);

  const sendReplyMutation = useSendReplyMutation();
  const draftReplyMutation = useDraftReplyMutation();
  const summarizeMutation = useSummarizeThreadMutation();
  const categorizeMutation = useCategorizeThreadMutation();
  const categorizeAllMutation = useCategorizeAllMutation();
  const { data: uncategorizedCount } = useUncategorizedCountQuery();
  const { handleAIError } = useAIErrorHandler();

  useEffect(() => {
    document.title = categoryFilter ? `${categoryFilter} - Auto Mail` : 'Inbox - Auto Mail';
    setCurrentPage(1);

    // Auto-categorize trigger
    if (categoryFilter && uncategorizedCount !== undefined && uncategorizedCount > 0 && !categorizeAllMutation.isPending) {
      categorizeAllMutation.mutate(undefined, {
        onError: (err) => handleAIError(err, 'Failed to categorize remaining emails.')
      });
    }
  }, [categoryFilter, uncategorizedCount]);



  useEffect(() => {
    const handleSyncEvent = () => {
      queryClient.invalidateQueries({ queryKey: ['threads'] });
      if (selectedThreadId) {
        queryClient.invalidateQueries({ queryKey: ['threadDetails', selectedThreadId] });
      }
    };
    
    window.addEventListener('automail-synced', handleSyncEvent);
    return () => {
      window.removeEventListener('automail-synced', handleSyncEvent);
    };
  }, [selectedThreadId, queryClient]);

  const handleGenerateDraft = async () => {
    if (!prompt.trim() || !selectedThreadId) return;
    
    draftReplyMutation.mutate(
      { threadId: selectedThreadId, prompt },
      {
        onSuccess: (data) => {
          setDraft(data.draft);
        },
        onError: (err) => {
          console.error('Failed to generate draft reply:', err);
          handleAIError(err, 'Failed to generate draft reply.');
        }
      }
    );
  };

  const handleSendReply = async () => {
    if (!draft.trim() || !selectedThreadId) return;
    
    sendReplyMutation.mutate(
      { threadId: selectedThreadId, body: draft },
      {
        onSuccess: () => {
          setDraft('');
          setPrompt('');
        },
        onError: (err) => {
          console.error('Failed to send reply:', err);
        }
      }
    );
  };


  if (categorizeAllMutation.isPending && categoryFilter) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center h-full canvas-glow relative z-50 px-6 text-center">
        <div className="size-16 rounded-2xl bg-primary-soft flex items-center justify-center mb-6 animate-pop">
          <Sparkles className="size-8 text-primary stroke-[2.2px] animate-pulse" />
        </div>
        <h2 className="text-[24px] font-extrabold tracking-[-0.03em] text-foreground mb-2 animate-rise">Categorizing your inbox...</h2>
        <p className="text-muted-foreground text-[15px] animate-rise" style={{ animationDelay: '80ms' }}>
          Our AI is organizing {uncategorizedCount} remaining emails.
        </p>
        <div className="mt-8 flex gap-2">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2.5 rounded-full bg-faint animate-dot" style={{ animationDelay: `${i * 0.16}s` }} />
          ))}
        </div>
      </div>
    );
  }

  const listCategoryStyle = categoryFilter ? getCategoryStyle(categoryFilter) : null;

  return (
    <div className="flex-1 flex h-full min-w-0 bg-background overflow-hidden">
      {/* Pane 1: Threads List (Column 2 in Dashboard) */}
      <div className="w-[380px] shrink-0 border-r border-border flex flex-col h-full bg-card">
        <div className="h-16 border-b border-border flex items-center justify-between gap-3 px-5 shrink-0 bg-card/85 backdrop-blur-md sticky top-0 z-10">
          <h2 className="flex items-center gap-2.5 min-w-0 text-[20px] font-extrabold tracking-[-0.03em] text-foreground">
            {listCategoryStyle && <span className={`size-2.5 shrink-0 rounded-full ${listCategoryStyle.dot}`} />}
            <span className="truncate">{categoryFilter ? `${categoryFilter}` : 'Inbox'}</span>
          </h2>
          
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[12px] text-muted-foreground font-semibold tabular-nums mr-1.5">
              {totalThreads > 0 ? `${(currentPage - 1) * limit + 1}-${Math.min(currentPage * limit, totalThreads)} of ${totalThreads}` : ''}
            </span>
            <Button 
              variant="ghost" 
              size="icon" 
              className="size-7 rounded-md" 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="size-7 rounded-md" 
              onClick={() => setCurrentPage(p => p + 1)}
              disabled={currentPage * limit >= totalThreads}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>

        {/* Thread List */}
        <div className="flex-1 overflow-y-auto">
          {loadingThreads ? (
            <div aria-busy="true">
              <span className="sr-only">Loading mails...</span>
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="px-5 py-4 flex flex-col gap-2.5 border-b border-line-soft">
                  <div className="flex items-center justify-between gap-6">
                    <div className="h-3.5 w-2/3 rounded-full bg-secondary animate-pulse" />
                    <div className="h-3 w-10 rounded-full bg-secondary animate-pulse" />
                  </div>
                  <div className="h-3 w-full rounded-full bg-secondary/70 animate-pulse" />
                  <div className="h-3 w-4/5 rounded-full bg-secondary/70 animate-pulse" />
                </div>
              ))}
            </div>
          ) : threads.length === 0 ? (
            <div className="h-full p-8 text-center flex flex-col items-center justify-center gap-4 animate-rise">
              <div className="size-14 rounded-2xl bg-secondary flex items-center justify-center">
                <Mail className="size-6 text-faint" />
              </div>
              <span className="text-[14px] font-semibold text-muted-foreground">Your inbox is empty.</span>
            </div>
          ) : (
            <div>
              {threads.map((thread: Thread) => {
                const date = new Date(thread.lastMessageDate);
                const isSelected = selectedThreadId === thread.id;

                return (
                  <div
                    key={thread.id}
                    onClick={() => {
                      const q = searchParams.toString();
                      router.push(`/dashboard/${thread.id}${q ? `?${q}` : ''}`);
                    }}
                    className={`group relative px-5 py-4 flex flex-col gap-1.5 cursor-pointer border-b border-line-soft transition-colors duration-200 ${
                      isSelected ? 'bg-row-active' : 'hover:bg-secondary/60'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="thread-indicator"
                        transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                        className="absolute left-0 top-0 bottom-0 w-[3px] bg-primary"
                      />
                    )}
                    
                    <div className="flex justify-between items-baseline gap-3">
                      <span className="text-[14px] font-bold truncate flex-1 leading-snug text-foreground">
                        {thread.subject || 'No Subject'}
                      </span>
                      <span className={`text-[12px] whitespace-nowrap tabular-nums ${isSelected ? 'text-primary-ink font-bold' : 'text-muted-foreground font-semibold'}`}>
                        {date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    
                    <p className="text-[13px] text-muted-foreground line-clamp-2 leading-relaxed">
                      {thread.snippet}
                    </p>
                    
                    {thread.summary && (
                      <div className="mt-1 flex">
                        <Badge>
                          <Sparkles /> AI Summary
                        </Badge>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Pane 2: Reading Panel & Workspace (Column 3 in Dashboard) */}
      <div className="flex-1 flex flex-col h-full min-w-0 bg-background relative overflow-y-auto">
        {loadingDetails ? (
          <div className="p-8 max-w-4xl mx-auto w-full space-y-6" aria-busy="true">
            <span className="sr-only">Loading thread workspace...</span>
            <div className="h-8 w-3/4 rounded-full bg-secondary animate-pulse" />
            <div className="rounded-2xl bg-card shadow-card p-6 flex flex-col gap-3">
              <div className="h-3 w-32 rounded-full bg-secondary animate-pulse" />
              <div className="h-3 w-full rounded-full bg-secondary animate-pulse" />
              <div className="h-3 w-5/6 rounded-full bg-secondary animate-pulse" />
            </div>
            <div className="h-64 rounded-2xl bg-card shadow-card p-6 flex items-start gap-3">
              <div className="size-9 rounded-full bg-secondary animate-pulse" />
              <div className="flex-1 flex flex-col gap-2 pt-1">
                <div className="h-3 w-40 rounded-full bg-secondary animate-pulse" />
                <div className="h-3 w-24 rounded-full bg-secondary animate-pulse" />
              </div>
            </div>
          </div>
        ) : details ? (
          <div key={details.thread.id} className="p-8 max-w-4xl mx-auto w-full space-y-6 pb-32">
            
            {/* 1. Header & Metadata Section */}
            <div className="flex justify-between items-start gap-6 animate-rise">
              <h1 className="text-[28px] font-extrabold leading-[1.15] tracking-[-0.03em] text-foreground">
                {details.thread.subject ? details.thread.subject.charAt(0).toUpperCase() + details.thread.subject.slice(1) : 'No Subject'}
              </h1>
              <div className="flex items-center gap-3 shrink-0 pt-1">
                {details.emails[0]?.category && details.emails[0]?.category !== 'Uncategorized' && (
                  <Badge className={getCategoryColor(details.emails[0]?.category) + " shrink-0 h-7 px-3 text-[12px]"}>
                    <span className={`size-2 rounded-full ${getCategoryStyle(details.emails[0]?.category).dot}`} />
                    {details.emails[0]?.category}
                  </Badge>
                )}
                <Button 
                  size="sm" 
                  className="h-9 px-4 rounded-[10px] text-[13px]" 
                  onClick={() => {
                    // Navigate to compose prefilled
                    // Find the first email not sent by the user (checking labelIds for 'SENT')
                    const receivedEmail = details.emails.slice().reverse().find((e: any) => !e.labelIds?.includes('SENT'));
                    const rawSender = receivedEmail ? receivedEmail.sender : (details.emails[0]?.receiver || '');
                    const extractEmail = (str: string) => {
                      const match = str.match(/<([^>]+)>/);
                      return match ? match[1] : str.trim();
                    };
                    const replyToAddress = extractEmail(rawSender);
                    const subjectText = details.thread.subject.toLowerCase().startsWith('re:') ? details.thread.subject : 'Re: ' + details.thread.subject;
                    router.push(`/dashboard/compose?threadId=${details.thread.id}&to=${encodeURIComponent(replyToAddress)}&subject=${encodeURIComponent(subjectText)}`);
                  }}
                >
                  <Reply className="size-4" />
                  Reply in this thread
                </Button>
              </div>
            </div>

            {/* 2. AI Thread Summary Card */}
            {(!details.thread.summary || details.thread.summary.includes('Failed to generate') || details.thread.summary.trim() === '') ? (
              <div className="rounded-2xl border border-dashed border-border bg-card/60 flex flex-col items-center justify-center p-8 gap-3 text-center animate-rise" style={{ animationDelay: '60ms' }}>
                <div className="size-11 rounded-xl bg-primary-soft flex items-center justify-center">
                  <Sparkles className="size-5 text-primary stroke-[2.2px]" />
                </div>
                <p className="text-[14px] text-muted-foreground max-w-sm leading-relaxed">
                  This thread hasn't been summarized yet. Generate an AI executive summary to quickly understand the context.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-1 h-9 px-4 rounded-[10px] text-[13px]"
                  onClick={() => summarizeMutation.mutate(details.thread.id, {
                    onError: (err) => handleAIError(err, 'Failed to generate summary')
                  })}
                  disabled={summarizeMutation.isPending}
                >
                  {summarizeMutation.isPending ? (
                    <><RefreshCw className="size-3.5 animate-spin" /> Analyzing thread...</>
                  ) : (
                    <><Sparkles className="size-3.5" /> Generate Summary</>
                  )}
                </Button>
              </div>
            ) : (
              <Card className="gap-0 py-0 animate-rise" style={{ animationDelay: '60ms' }}>
                <div className="px-6 pt-5 flex items-center gap-2.5">
                  <span className="size-7 rounded-lg bg-primary-soft flex items-center justify-center">
                    <Sparkles className="size-3.5 text-primary stroke-[2.4px]" />
                  </span>
                  <span className="micro-label text-primary-ink">Executive Summary</span>
                </div>
                <div className="px-6 pt-3 pb-6 text-[15px] leading-relaxed text-ink-2">
                  {details.thread.summary}
                </div>
              </Card>
            )}

            {/* 3. Conversation Thread */}
            <div className="space-y-4 relative">
              {/* Vertical connecting line */}
              {details.emails.length > 1 && (
                <div className="absolute left-[19px] top-10 bottom-10 w-0.5 rounded-full bg-border z-0 hidden sm:block"></div>
              )}
              
              {details.emails.map((email: Email, idx: number) => (
                <div key={email.id} className="relative z-10 flex gap-4 animate-rise" style={{ animationDelay: `${120 + Math.min(idx, 8) * 60}ms` }}>
                  
                  {/* Timeline Avatar */}
                  {details.emails.length > 1 && (
                    <div className="hidden sm:flex flex-col items-center pt-4">
                      <Avatar initial={email.sender.charAt(0).toUpperCase()} size={40} className="ring-4 ring-background" />
                    </div>
                  )}
                  
                  {/* Message Card */}
                  <Card className="flex-1 min-w-0 gap-0 py-0 transition-shadow duration-300 hover:shadow-soft">
                    <div className="px-5 py-3.5 border-b border-line-soft flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar
                          initial={email.sender.charAt(0).toUpperCase()}
                          size={34}
                          className={details.emails.length > 1 ? 'sm:hidden' : ''}
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[14px] font-bold text-foreground leading-tight truncate">{email.sender}</span>
                          <span className="text-[12px] text-muted-foreground truncate">to {email.receiver}</span>
                        </div>
                      </div>
                      <span className="text-[12px] text-muted-foreground font-semibold whitespace-nowrap tabular-nums">
                        {new Date(email.internalDate).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                      </span>
                    </div>
                    
                    <div className="p-0">
                      {email.html ? (
                        <div className="bg-white">
                          <iframe
                            srcDoc={email.html}
                            sandbox="allow-popups allow-same-origin"
                            className="w-full min-h-[300px] border-none block"
                            onLoad={(e) => {
                              const iframe = e.target as HTMLIFrameElement;
                              if (iframe.contentWindow) {
                                iframe.style.height = iframe.contentWindow.document.body.scrollHeight + 50 + 'px';
                              }
                            }}
                          />
                        </div>
                      ) : (
                        <div className="px-6 py-5 text-[14.5px] leading-[1.65] whitespace-pre-wrap text-ink-2">
                          {email.body}
                        </div>
                      )}
                    </div>
                  </Card>
                </div>
              ))}
            </div>



          </div>
        ) : (
          <div className="relative flex-1 flex flex-col items-center justify-center p-8 text-center gap-5">
            <div className="pointer-events-none absolute inset-0 dot-grid" />
            <div className="relative size-16 rounded-2xl bg-card shadow-soft flex items-center justify-center animate-pop">
              <Mail className="size-7 text-primary stroke-[2.2px]" />
            </div>
            <div className="relative flex flex-col items-center gap-1.5 animate-rise" style={{ animationDelay: '80ms' }}>
              <span className="font-extrabold text-[18px] tracking-[-0.02em] text-foreground">No Thread Selected</span>
              <span className="text-[14px] text-muted-foreground max-w-[280px] leading-relaxed">Select an email thread from the list to view the conversation and AI workspace.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
