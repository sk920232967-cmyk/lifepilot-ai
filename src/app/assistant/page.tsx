'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Bot,
  Compass,
  Loader2,
  Send,
  Sparkles,
  Target,
  User,
} from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';

const EXAMPLE_PROMPT =
  'I want to become an AI Engineer, build my own AI company, improve my English, learn advanced programming, and achieve financial independence by 2036.';

const MENTOR_MODES = [
  {
    label: 'Goal Analyzer',
    prompt: 'Analyze my current goals for realism, timeline, and potential bottlenecks.',
  },
  {
    label: 'Skill Gap Analyzer',
    prompt: 'What are the biggest skill gaps between my current level and my 2036 goals?',
  },
  {
    label: 'Progress Analyzer',
    prompt: 'Evaluate my current task and milestone completion pace and suggest adjustments.',
  },
  {
    label: 'Smart Task Suggestions',
    prompt: 'Suggest 3 high-leverage daily tasks I should focus on this week.',
  },
  {
    label: 'Weekly Planning',
    prompt: 'Create a realistic weekly execution plan for my top goals.',
  },
  {
    label: 'Dependency Analysis',
    prompt: 'Identify dependencies between my goals so I sequence them in the right order.',
  },
];

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function AssistantContent() {
  const { data, setDataDirect } = useLifePilot();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [generatingRoadmap, setGeneratingRoadmap] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = searchParams.get('prompt');
    if (q) setInput(q);
  }, [searchParams]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [data?.ai_conversations.length]);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || sending) return;

    setSending(true);
    setError(null);
    if (!textOverride) setInput('');

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to get AI response');
      setDataDirect(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSending(false);
    }
  };

  const handleGenerateRoadmap = async () => {
    setGeneratingRoadmap(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ replaceExisting: true }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to generate roadmap');
      setDataDirect(json.data);
      router.push('/roadmap');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate roadmap');
    } finally {
      setGeneratingRoadmap(false);
    }
  };

  if (!data) return null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Chat Column */}
      <div className="glass-card flex h-[calc(100vh-9rem)] flex-col rounded-2xl lg:col-span-2">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold">AI Mentor</h1>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Goal Analyzer, Skill Gaps, Dependencies & Roadmap Architect
              </p>
            </div>
          </div>
          <button
            onClick={handleGenerateRoadmap}
            disabled={generatingRoadmap || data.goals.length === 0}
            className="btn-primary inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {generatingRoadmap ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Compass className="h-3.5 w-3.5" />
            )}
            Generate My Roadmap
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {data.ai_conversations.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-500">
                  <Sparkles className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20'
                    : 'border border-slate-200/80 bg-white/60 text-slate-800 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-200'
                }`}
              >
                <div className="whitespace-pre-wrap">{renderFormattedText(msg.content)}</div>
                {msg.follow_up_questions && msg.follow_up_questions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-3 dark:border-white/10">
                    {msg.follow_up_questions.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => setInput(q)}
                        className="rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1 text-left text-[11px] font-medium text-indigo-600 transition hover:bg-indigo-500/20 dark:text-indigo-300"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:text-zinc-200">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
              Analyzing goals, dependencies, and realistic timelines...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-slate-200/80 p-4 dark:border-white/10">
          {error && (
            <div className="mb-2 rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-500">
              {error}
            </div>
          )}
          <div className="mb-2 flex flex-wrap gap-1.5">
            {MENTOR_MODES.map((m) => (
              <button
                key={m.label}
                type="button"
                onClick={() => setInput(m.prompt)}
                className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1 text-[10px] font-semibold text-indigo-400 transition hover:bg-indigo-500/20"
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setInput(EXAMPLE_PROMPT)}
              className="text-[11px] font-medium text-indigo-500 hover:underline"
            >
              Try example: &ldquo;Become an AI Engineer & achieve financial independence by 2036&rdquo;
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tell me your goals, current skills, and daily available hours..."
              className="flex-1 rounded-xl border border-slate-200 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-white/10"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </form>
        </div>
      </div>

      {/* Extracted Goals Sidebar */}
      <div className="space-y-4">
        <div className="glass-card rounded-2xl p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Target className="h-4 w-4 text-indigo-500" />
            Extracted Goals ({data.goals.length})
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            Automatically structured from your planning conversation.
          </p>
          <div className="mt-4 space-y-3">
            {data.goals.map((g) => (
              <div
                key={g.id}
                className="rounded-xl border border-slate-200/70 p-3 dark:border-white/10"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-semibold">{g.title}</div>
                  <span className="shrink-0 rounded-md bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-500">
                    {g.horizon === 'short_term' ? 'Short' : 'Long'}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
                  {g.description}
                </p>
                <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Target: {g.target_date || 'TBD'}</span>
                  <span className="uppercase">{g.priority}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AssistantPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm">Loading AI Assistant...</div>}>
      <AssistantContent />
    </Suspense>
  );
}
