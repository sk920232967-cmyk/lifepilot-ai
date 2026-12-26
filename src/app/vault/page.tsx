'use client';

import React, { useState } from 'react';
import { BookOpen, ExternalLink, Plus, Search, Trash2 } from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';
import { VaultNote } from '@/types/lifepilot';

export default function KnowledgeVaultPage() {
  const { data, addVaultNote, deleteVaultNote } = useLifePilot();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | VaultNote['category']>('All');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'Note' as VaultNote['category'],
    resource_url: '',
    goal_id: '',
    tags: '',
  });

  if (!data) return null;

  const notes = (data.vault_notes || []).filter((n) => {
    const matchesCat = catFilter === 'All' || n.category === catFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q) ||
      n.tags.some((t) => t.toLowerCase().includes(q));
    return matchesCat && matchesSearch;
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await addVaultNote({
      ...form,
      goal_id: form.goal_id || null,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setForm({
      title: '',
      content: '',
      category: 'Note',
      resource_url: '',
      goal_id: '',
      tags: '',
    });
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Knowledge Vault</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Save notes, learning resources, playbooks, and ideas linked to your goals.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" />
          New Note
        </button>
      </div>

      {/* Search & Category Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes, tags, or resources..."
            className="w-full rounded-xl border border-slate-200/80 bg-[var(--bg-surface)] py-2 pl-9 pr-3 text-sm outline-none dark:border-white/10"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Note', 'Resource', 'Idea', 'Playbook'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCatFilter(cat)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 ease-out ${
                catFilter === cat
                  ? 'pill-active'
                  : 'btn-secondary text-[var(--text-secondary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="glass-card grid grid-cols-1 gap-3 rounded-2xl p-5 sm:grid-cols-2"
        >
          <input
            type="text"
            required
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none dark:border-white/10"
          />
          <select
            value={form.category}
            onChange={(e) =>
              setForm({ ...form, category: e.target.value as VaultNote['category'] })
            }
            className="rounded-xl border border-slate-200/80 bg-[var(--bg-elevated)] px-3.5 py-2 text-sm outline-none dark:border-white/10"
          >
            <option value="Note">Note</option>
            <option value="Resource">Learning Resource</option>
            <option value="Idea">Idea</option>
            <option value="Playbook">Playbook</option>
          </select>
          <input
            type="url"
            placeholder="Resource URL (optional)"
            value={form.resource_url}
            onChange={(e) => setForm({ ...form, resource_url: e.target.value })}
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none dark:border-white/10"
          />
          <select
            value={form.goal_id}
            onChange={(e) => setForm({ ...form, goal_id: e.target.value })}
            className="rounded-xl border border-slate-200/80 bg-[var(--bg-elevated)] px-3.5 py-2 text-sm outline-none dark:border-white/10"
          >
            <option value="">Connect to Goal (optional)</option>
            {data.goals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Tags (comma-separated)"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none dark:border-white/10 sm:col-span-2"
          />
          <textarea
            rows={3}
            placeholder="Write your note, summary, or key takeaways..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none dark:border-white/10 sm:col-span-2"
          />
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-xl px-4 py-2 text-xs text-slate-500"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary rounded-xl px-4 py-2 text-xs font-semibold">
              Save to Vault
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {notes.length === 0 ? (
          <div className="glass-card rounded-2xl border-dashed p-8 text-center text-sm text-slate-500 dark:text-zinc-400 md:col-span-2">
            No vault notes match your search.
          </div>
        ) : (
          notes.map((n) => {
            const linkedGoal = data.goals.find((g) => g.id === n.goal_id);
            return (
              <div key={n.id} className="glass-card-hover rounded-2xl p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-medium uppercase text-[var(--text-secondary)]">
                    <BookOpen className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>{n.category}</span>
                  </div>
                  <button
                    onClick={() => deleteVaultNote(n.id)}
                    className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
                <h3 className="mt-2 text-base font-semibold">{n.title}</h3>
                <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[var(--text-secondary)]">
                  {n.content}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {n.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                    >
                      #{t}
                    </span>
                  ))}
                  {linkedGoal && (
                    <span className="rounded-lg border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-primary)]">
                      Goal: {linkedGoal.title}
                    </span>
                  )}
                  {n.resource_url && (
                    <a
                      href={n.resource_url}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      Open <ExternalLink className="h-3 w-3" strokeWidth={1.5} />
                    </a>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
