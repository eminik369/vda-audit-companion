'use client';

import { Send, Sparkles, AlertTriangle, BookOpen } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { useTranslations } from 'next-intl';
import { askCopilot } from '@/server/actions/copilot';
import { Button } from '@/components/ui/Button';
import { ClauseChip } from '@/components/ui/ClauseChip';
import { Input } from '@/components/ui/Input';
import { Kbd } from '@/components/ui/Kbd';
import { cn } from '@/lib/cn';

export interface Citation {
  documentId: string;
  chunkId: string;
  snippet: string;
  clauseRef?: string;
  score: number;
}

interface UserMessage {
  id: string;
  role: 'user';
  text: string;
}

interface AssistantMessage {
  id: string;
  role: 'assistant';
  /** Fully resolved text. */
  text: string;
  /** Current revealed substring for typewriter simulation. */
  streamed: string;
  citations: Citation[];
  noAnswer: boolean;
  /** While true, the content is still being streamed. */
  streaming: boolean;
}

type ChatMessage = UserMessage | AssistantMessage;

export interface AuditCopilotProps {
  locale: 'it' | 'en';
}

const MESSAGES_HEIGHT = 480;

/**
 * Audit Copilot RAG chat panel. Posts queries via the `askCopilot` server
 * action, then reveals the reply with a rAF-paced typewriter (~7ms/char)
 * so the UI feels like a real streaming model. Citations become numbered
 * ClauseChips underneath each assistant turn and open a popover showing
 * the retrieved chunk snippet.
 */
export function AuditCopilot({ locale }: AuditCopilotProps) {
  const t = useTranslations('documents.ragChat');
  const tCommon = useTranslations('common');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [query, setQuery] = useState('');
  const [pending, setPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const suggestedPromptsRaw = t.raw('suggestedPrompts') as unknown;
  const suggestedPrompts: string[] = Array.isArray(suggestedPromptsRaw)
    ? (suggestedPromptsRaw as string[])
    : [];

  // Auto-scroll to bottom on new message tick.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const streamReveal = useCallback((assistantId: string, fullText: string) => {
    let idx = 0;
    let last = performance.now();
    const step = (now: number) => {
      // reveal roughly 1 char every 7ms
      const elapsed = now - last;
      if (elapsed >= 6) {
        const ticks = Math.min(Math.max(1, Math.floor(elapsed / 7)), 6);
        idx = Math.min(fullText.length, idx + ticks);
        last = now;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId && m.role === 'assistant'
              ? { ...m, streamed: fullText.slice(0, idx) }
              : m,
          ),
        );
      }
      if (idx < fullText.length) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId && m.role === 'assistant'
              ? { ...m, streamed: fullText, streaming: false }
              : m,
          ),
        );
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, []);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || pending) return;
      const userId = `u-${Date.now()}`;
      const userMsg: UserMessage = { id: userId, role: 'user', text };
      setMessages((prev) => [...prev, userMsg]);
      setQuery('');
      setPending(true);

      // Placeholder assistant bubble while awaiting server.
      const assistantId = `a-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: 'assistant',
          text: '',
          streamed: '',
          citations: [],
          noAnswer: false,
          streaming: true,
        },
      ]);

      try {
        const result = await askCopilot({ query: text, locale });
        if (!result.ok) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId && m.role === 'assistant'
                ? {
                    ...m,
                    text: tCommon('error'),
                    streamed: tCommon('error'),
                    noAnswer: true,
                    streaming: false,
                  }
                : m,
            ),
          );
        } else {
          const { answer, citations, noAnswer } = result.data;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId && m.role === 'assistant'
                ? {
                    ...m,
                    text: answer,
                    streamed: '',
                    citations,
                    noAnswer,
                    streaming: true,
                  }
                : m,
            ),
          );
          streamReveal(assistantId, answer);
        }
      } catch {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId && m.role === 'assistant'
              ? {
                  ...m,
                  text: tCommon('error'),
                  streamed: tCommon('error'),
                  noAnswer: true,
                  streaming: false,
                }
              : m,
          ),
        );
      } finally {
        setPending(false);
      }
    },
    [locale, pending, streamReveal, tCommon],
  );

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void send(query);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void send(query);
    }
  };

  return (
    <div className="flex h-full flex-col rounded-lg border border-border bg-bg-elevated tick-corners">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-border-subtle px-4 py-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-accent">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="label-caps">{t('title')}</span>
          </div>
          <p className="text-2xs text-fg-muted">{t('disclaimer')}</p>
        </div>
      </div>

      {/* Suggested prompts chip row */}
      {suggestedPrompts.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-border-subtle bg-bg-surface/70 px-4 py-2">
          <span className="label-caps-2xs text-fg-subtle">
            {t('suggested')}
          </span>
          {suggestedPrompts.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() => void send(p)}
              disabled={pending}
              className={cn(
                'inline-flex h-6 items-center rounded-sm border border-border bg-bg-sunken px-2 font-mono text-2xs text-fg-muted',
                'transition-colors duration-cmd ease-cmd',
                'hover:border-accent-muted hover:text-fg-primary',
                'disabled:cursor-not-allowed disabled:opacity-60',
              )}
            >
              {p}
            </button>
          ))}
        </div>
      ) : null}

      {/* Messages scroll area */}
      <div
        ref={scrollRef}
        style={{ height: MESSAGES_HEIGHT }}
        className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-border-subtle bg-bg-sunken text-accent">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="max-w-xs text-xs text-fg-muted">{t('emptyState')}</p>
          </div>
        ) : null}

        {messages.map((m) => (m.role === 'user' ? (
          <UserBubble key={m.id} message={m} />
        ) : (
          <AssistantBubble key={m.id} message={m} locale={locale} />
        )))}
      </div>

      {/* Input area */}
      <form
        onSubmit={onSubmit}
        className="flex items-center gap-2 border-t border-border-subtle px-3 py-2"
      >
        <div className="flex-1">
          <Input
            inputSize="md"
            placeholder={t('placeholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={pending}
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={pending || query.trim().length < 3}
          loading={pending}
          leftIcon={<Send className="h-3.5 w-3.5" />}
        >
          {pending ? t('thinking') : t('sendHint').split(' · ')[0]}
        </Button>
      </form>

      {/* ⌘K hint strip */}
      <div className="flex items-center justify-between gap-2 border-t border-border-subtle px-3 py-1.5 text-2xs text-fg-subtle">
        <span>{t('sendHint')}</span>
        <span className="inline-flex items-center gap-1">
          <Kbd>⌘K</Kbd>
          <span>{t('searchFullText')}</span>
        </span>
      </div>
    </div>
  );
}

function UserBubble({ message }: { message: UserMessage }) {
  return (
    <div className="flex justify-end">
      <div className="flex max-w-[85%] flex-col items-end gap-1">
        <span className="label-caps-2xs text-fg-subtle">
          you · {message.id.slice(-4)}
        </span>
        <div className="rounded-sm border border-accent/40 bg-accent/10 px-3 py-2 text-sm text-fg-primary">
          {message.text}
        </div>
      </div>
    </div>
  );
}

function AssistantBubble({
  message,
  locale,
}: {
  message: AssistantMessage;
  locale: 'it' | 'en';
}) {
  const t = useTranslations('documents.ragChat');
  return (
    <div className="flex justify-start">
      <div className="flex max-w-[92%] flex-col items-start gap-1.5">
        <span className="label-caps-2xs flex items-center gap-1 text-accent">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          copilot · {message.id.slice(-4)}
        </span>
        {message.noAnswer ? (
          <NoAnswerCard text={message.streamed || message.text} locale={locale} />
        ) : (
          <div className="rounded-sm border border-border bg-bg-surface px-3 py-2 text-sm text-fg-primary">
            <pre
              className={cn(
                'whitespace-pre-wrap font-sans text-sm text-fg-primary',
                message.streaming && 'after:ml-0.5 after:animate-pulseSubtle after:bg-accent after:text-accent after:content-["\\258D"]',
              )}
            >
              {message.streamed}
            </pre>
          </div>
        )}

        {message.citations.length > 0 && !message.streaming ? (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="label-caps-2xs text-fg-subtle">
              {t('citations')}
            </span>
            {message.citations.map((c, i) => (
              <ClauseChip
                key={c.chunkId}
                refText={`[${i + 1}] ${c.clauseRef ?? 'doc'} · ${c.score.toFixed(2)}`}
                popoverContent={
                  <div className="flex flex-col gap-1">
                    <span className="label-caps-2xs text-fg-subtle">
                      {t('citationInlineLabel')} [{i + 1}]
                    </span>
                    <p className="text-xs text-fg-primary">{c.snippet}</p>
                  </div>
                }
              />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function NoAnswerCard({ text, locale }: { text: string; locale: 'it' | 'en' }) {
  const t = useTranslations('documents.ragChat');
  const samples =
    locale === 'it'
      ? ['Frequenza VW', 'Control Plan prodotto', 'Findings etichettatura']
      : ['VW frequency', 'Product Control Plan', 'Labelling findings'];
  return (
    <div className="flex items-start gap-2 rounded-sm border border-status-warning/40 bg-[hsl(38_92%_52%/0.1)] px-3 py-2">
      <AlertTriangle
        className="mt-0.5 h-4 w-4 text-[hsl(38_92%_62%)]"
        aria-hidden="true"
      />
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="label-caps text-[hsl(38_92%_62%)]">
          {t('noAnswerTitle')}
        </span>
        <p className="text-sm text-fg-primary">{text || t('noAnswer')}</p>
        <p className="text-2xs text-fg-muted">{t('noAnswerHint')}</p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {samples.map((s) => (
            <span
              key={s}
              className="inline-flex h-5 items-center rounded-sm border border-border bg-bg-sunken px-1.5 font-mono text-2xs text-fg-muted"
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
