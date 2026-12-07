'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useRouter, usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useChatSessions, useChatHistory, useAskQuestionMutation } from '../hooks/useChat';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Loader2, Plus, MessageSquare, ExternalLink, Bot, Check, Search, Sparkles, Send, RefreshCw, FileText, ArrowRight, ArrowUp, Mail, User, Calendar, X } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Avatar } from '@/components/ui/avatar';
import { getCategoryStyle } from '@/utils/category';
import { useAIErrorHandler } from '@/hooks/useAIErrorHandler';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources: Array<{
    id: string;
    threadId: string;
    sender: string;
    subject: string;
    internalDate: string;
    category: string;
  }> | null;
  createdAt: string;
}

interface ChatSession {
  sessionId: string;
  title: string | null;
  lastActive: string;
}

export function ChatPage() {
  const queryClient = useQueryClient();
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  
  const currentSessionId = (params.chatId as string) || null;
  const [query, setQuery] = useState('');
  
  const [selectedSourceEmail, setSelectedSourceEmail] = useState<any | null>(null);
  const [fetchingSourceEmail, setFetchingSourceEmail] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = 'AI Search Chat - Auto Mail';
  }, []);

  const { data: sessions = [], isLoading: loadingSessions, refetch: refetchSessions } = useChatSessions();

  const { data: messages = [], isLoading: loadingMessages } = useChatHistory(currentSessionId);

  const askMutation = useAskQuestionMutation();
  const { handleAIError } = useAIErrorHandler();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, askMutation.isPending]);

  const startNewSession = () => {
    router.push('/dashboard/chat');
    setSelectedSourceEmail(null);
  };

  const handleQuerySend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || askMutation.isPending) return;

    const userQueryText = query;
    setQuery('');

    askMutation.mutate(
      { query: userQueryText, sessionId: currentSessionId || undefined },
      {
        onSuccess: (data) => {
          if (!currentSessionId && data.sessionId) {
            router.push(`/dashboard/chat/${data.sessionId}`);
          }
        },
        onError: (err) => {
          console.error('Failed to ask question:', err);
          handleAIError(err, 'Failed to send message.');
        }
      }
    );
  };

  const handlePreviewSource = async (emailId: string) => {
    setFetchingSourceEmail(true);
    try {
      const match = messages.find((m: ChatMessage) => m.sources?.some((s: any) => s.id === emailId));
      const sourceMeta = match?.sources?.find((s: any) => s.id === emailId);
      
      if (sourceMeta) {
        const threadDetails = await api.get(`/api/emails/threads/${sourceMeta.threadId}`);
        const emailDetail = threadDetails.emails.find((e: any) => e.id === emailId);
        setSelectedSourceEmail(emailDetail || sourceMeta);
      }
    } catch (e) {
      console.error('Failed to preview email source:', e);
    } finally {
      setFetchingSourceEmail(false);
    }
  };

  const renderMessageContent = (content: string, sources: any[] | null) => {
    // Convert [hash] to standard markdown links [hash](#hash) so react-markdown can parse them
    const contentWithLinks = content.replace(/\[([a-f0-9]{16})\]/g, '[$1](#$1)');

    return (
      <div className="prose dark:prose-invert prose-sm max-w-none text-foreground prose-p:text-[15px] prose-p:leading-relaxed prose-li:text-[15px] prose-strong:font-extrabold prose-strong:text-primary-ink prose-headings:font-extrabold prose-headings:tracking-tight prose-pre:bg-secondary prose-pre:text-muted-foreground">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
          a: ({ node, href, children, ...props }) => {
            if (href && href.startsWith('#')) {
              const emailId = href.substring(1);
              const sourceObj = sources?.find(s => s.id === emailId);
              if (sourceObj || sources) {
                return (
                  <button
                    onClick={() => handlePreviewSource(emailId)}
                    className="press mx-0.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-primary-soft hover:bg-primary/15 text-[11px] font-bold text-primary-ink cursor-pointer align-baseline no-underline"
                    title={`Source: ${sourceObj?.subject || emailId}`}
                  >
                    <Mail className="size-3 stroke-[2.4px]" />
                    <span>Ref</span>
                  </button>
                );
              }
              return <span>[{emailId}]</span>;
            }
            return <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline" {...props}>{children}</a>;
          }
        }}
      >
        {contentWithLinks}
      </ReactMarkdown>
      </div>
    );
  };

  return (
    <div className="flex-1 flex h-full min-w-0 bg-background overflow-hidden relative">
      
      {/* Sidebar Panel 1: Chat Sessions */}
      <div className="w-[300px] border-r border-border flex flex-col h-full bg-sidebar shrink-0">
        <div className="h-16 border-b border-border flex justify-between items-center px-5 shrink-0">
          <span className="text-[15px] font-extrabold tracking-[-0.02em] text-foreground">
            Chat History
          </span>
          <Button variant="ghost" size="icon" onClick={startNewSession} className="rounded-full size-8">
            <Plus className="size-4 stroke-[2.4px]" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {loadingSessions ? (
            <div className="space-y-1.5" aria-busy="true">
              <span className="sr-only">Loading history...</span>
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="h-10 rounded-[9px] bg-secondary animate-pulse" style={{ opacity: 1 - i * 0.15 }} />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="px-4 py-10 text-center text-[13px] font-medium text-muted-foreground flex flex-col items-center gap-3">
              <span className="size-11 rounded-xl bg-secondary flex items-center justify-center">
                <MessageSquare className="size-5 text-faint" />
              </span>
              No chat logs found.
            </div>
          ) : (
            sessions.map((session: ChatSession) => (
              <Button
                key={session.sessionId}
                variant={currentSessionId === session.sessionId ? 'secondary' : 'ghost'}
                onClick={() => router.push(`/dashboard/chat/${session.sessionId}`)}
                className={`w-full h-10 justify-start gap-3 rounded-[9px] px-3 text-left text-[13px] truncate ${
                  currentSessionId === session.sessionId ? 'border-transparent bg-secondary font-bold text-foreground hover:bg-secondary hover:shadow-none' : 'font-medium text-muted-foreground hover:text-foreground'
                }`}
              >
                <MessageSquare className={`size-4 shrink-0 ${currentSessionId === session.sessionId ? 'text-primary stroke-[2.4px]' : ''}`} />
                <span className="truncate flex-1">{session.title || 'Conversation Query'}</span>
              </Button>
            ))
          )}
        </div>
      </div>

      {/* Panel 2: Interactive Chat Stream */}
      <div className="flex-1 flex flex-col h-full bg-background min-w-0 relative">
        <div className="h-16 border-b border-border flex items-center justify-between px-6 shrink-0 bg-background/85 backdrop-blur-md z-10">
          <div className="flex items-center gap-3">
            <span className="size-9 rounded-[10px] bg-primary-soft flex items-center justify-center">
              <Search className="size-[18px] text-primary stroke-[2.6px]" />
            </span>
            <h1 className="text-[16px] font-extrabold tracking-[-0.02em] text-foreground">Smart Search Assistant</h1>
          </div>
          <Button variant="outline" size="sm" onClick={startNewSession} className="h-9 px-4 rounded-[10px] text-[13px]">
            <Plus className="size-3.5 stroke-[2.4px]" /> New Chat
          </Button>
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto px-6 pb-[140px]">
          {messages.length === 0 && !askMutation.isPending ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 max-w-xl mx-auto gap-6">
              <div className="size-16 rounded-2xl bg-primary-soft flex items-center justify-center animate-pop">
                <Search className="size-8 text-primary stroke-[2.6px]" />
              </div>
              <div className="space-y-2 animate-rise" style={{ animationDelay: '60ms' }}>
                <h2 className="text-[28px] font-extrabold tracking-[-0.03em] leading-tight text-foreground">Ask anything about your emails</h2>
                <p className="text-[15px] text-muted-foreground leading-relaxed">
                  Our smart search helps you find relevant emails, formulates accurate answers, and cites its sources.
                </p>
              </div>
              
              <div className="w-full flex flex-wrap justify-center gap-2.5 pt-2">
                {[
                  "Find all emails related to internship or job applications.",
                  "What did the professor say about the upcoming assignment deadline?",
                  "Summarize all latest updates regarding college placements.",
                ].map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setQuery(q);
                    }}
                    className="press animate-rise cursor-pointer rounded-full border border-border bg-card px-4 py-2.5 text-left text-[13px] font-semibold text-ink-2 shadow-card hover:border-primary/30 hover:bg-primary-soft hover:text-primary-ink"
                    style={{ animationDelay: `${140 + idx * 60}ms` }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-8 max-w-3xl mx-auto py-8">
              {messages.map((msg: ChatMessage) =>
                msg.role === 'user' ? (
                  <div key={msg.id} className="flex justify-end animate-rise">
                    <div className="max-w-[80%] rounded-[22px] rounded-br-md bg-foreground px-5 py-3 text-[15px] font-semibold leading-relaxed text-background shadow-card">
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex gap-4 animate-rise">
                    <Logo size="md" className="mt-0.5" />
                    <div className="min-w-0 flex-1">
                      {renderMessageContent(msg.content, msg.sources)}

                      {/* Sources Badge List */}
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-5 space-y-2.5">
                          <span className="micro-label text-muted-foreground block">
                            Sources Cited
                          </span>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {msg.sources.map((src, i) => (
                              <button
                                key={src.id}
                                onClick={() => handlePreviewSource(src.id)}
                                className="press flex min-w-0 cursor-pointer items-center gap-3 rounded-xl border border-border bg-card p-2.5 pr-3 text-left shadow-card hover:border-primary/40 hover:bg-primary-soft/60"
                                title={`Preview citation: ${src.subject}`}
                              >
                                <span className={`size-9 shrink-0 rounded-lg flex items-center justify-center ${getCategoryStyle(src.category).chip}`}>
                                  <Mail className="size-4" />
                                </span>
                                <span className="flex min-w-0 flex-1 flex-col">
                                  <span className="truncate text-[13px] font-bold text-foreground">{src.subject || 'Unknown Subject'}</span>
                                  <span className="truncate text-[12px] text-muted-foreground">{src.sender}</span>
                                </span>
                                <span className="shrink-0 rounded-md bg-foreground px-1.5 py-0.5 text-[11px] font-extrabold tabular-nums text-background">{i + 1}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}

              {askMutation.isPending && (
                <div className="flex gap-4 animate-rise">
                  <Logo size="md" className="mt-0.5" />
                  <div className="flex items-center gap-3 h-8 text-[14px] text-muted-foreground">
                    <span className="flex gap-1.5">
                      {[0, 1, 2].map((i) => (
                        <span key={i} className="size-2 rounded-full bg-faint animate-dot" style={{ animationDelay: `${i * 0.16}s` }} />
                      ))}
                    </span>
                    <span className="font-medium">Searching emails and thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Sticky Input Form Box */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent z-10 pointer-events-none">
          <div className="max-w-3xl mx-auto w-full pointer-events-auto">
            <form onSubmit={handleQuerySend} className="flex items-center gap-2 rounded-2xl border border-border bg-card p-2 pl-3 shadow-soft transition-[border-color,box-shadow] duration-200 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
              <Input
                placeholder="Ask a question about your emails..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                disabled={askMutation.isPending}
                className="h-11 flex-1 border-none bg-transparent px-3 text-[15px] shadow-none focus-visible:ring-0"
              />
              <Button
                type="submit"
                size="icon"
                disabled={askMutation.isPending || !query.trim()}
                className="size-11 rounded-xl disabled:opacity-100 disabled:bg-border disabled:text-white dark:disabled:text-faint"
              >
                <ArrowUp className="size-5 stroke-[2.8px]" />
                <span className="sr-only">Ask</span>
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* Pane 3: Interactive Citations Preview Panel */}
      <AnimatePresence>
        {selectedSourceEmail && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 420, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 260 }}
            className="relative z-20 border-l border-border flex flex-col h-full bg-card shrink-0 overflow-hidden shadow-[-24px_0_48px_rgba(15,23,42,0.06)]"
          >
            <div className="h-16 border-b border-border flex justify-between items-center px-6 shrink-0 w-[420px]">
              <span className="micro-label text-primary flex items-center gap-2">
                <FileText className="size-4" /> Citation Context
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedSourceEmail(null)}
                className="size-8 rounded-full"
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 w-[420px]">
              {fetchingSourceEmail ? (
                <div className="py-12 text-center text-[13px] text-muted-foreground flex flex-col items-center gap-3">
                  <RefreshCw className="size-5 animate-spin" />
                  <span>Loading full email content...</span>
                </div>
              ) : (
                <div key={selectedSourceEmail.id} className="space-y-5 animate-slide-in">
                  <h3 className="text-[20px] font-extrabold leading-tight tracking-[-0.02em] text-foreground">{selectedSourceEmail.subject}</h3>
                  <div className="flex items-center gap-3">
                    <Avatar initial={String(selectedSourceEmail.sender || '?').charAt(0).toUpperCase()} size={40} />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[14px] font-bold text-foreground">{selectedSourceEmail.sender}</span>
                      <span className="text-[12px] text-muted-foreground">{new Date(selectedSourceEmail.internalDate || selectedSourceEmail.createdAt).toLocaleString()}</span>
                    </div>
                    {selectedSourceEmail.category && (
                      <span className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-bold ${getCategoryStyle(selectedSourceEmail.category).chip}`}>
                        <span className={`size-1.5 rounded-full ${getCategoryStyle(selectedSourceEmail.category).dot}`} />
                        {selectedSourceEmail.category}
                      </span>
                    )}
                  </div>

                  <div className="h-px bg-border" />

                  <div className="text-[14px] leading-[1.65] text-ink-2 whitespace-pre-wrap max-h-96 overflow-y-auto">
                    {selectedSourceEmail.body}
                  </div>

                  {selectedSourceEmail.summary && (
                    <div className="rounded-xl bg-primary-soft/60 p-4 text-[13px] leading-relaxed text-ink-2">
                      <span className="micro-label text-primary-ink mb-2 flex items-center gap-1.5">
                        <Sparkles className="size-3.5" /> AI Summary
                      </span>
                      {selectedSourceEmail.summary}
                    </div>
                  )}

                  <div className="pt-4 border-t border-line-soft">
                    <Button
                      onClick={() => {
                        window.location.href = `/dashboard?category=${selectedSourceEmail.category || 'Professional'}`;
                      }}
                      variant="outline"
                      className="w-full h-11 rounded-xl text-[13px]"
                    >
                      <ExternalLink className="size-4" />
                      <span>Open Thread in Inbox</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
